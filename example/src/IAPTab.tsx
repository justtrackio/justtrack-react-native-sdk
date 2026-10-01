import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Text,
  View,
  Platform,
  Button,
  NativeModules,
} from "react-native";
import Checkbox from "./Checkbox";

import * as reactIAP from "react-native-iap";
import * as JustTrackSdk from "react-native-justtrack-sdk";
import globalStyles from "./styles";

const PRODUCT_LIST = Platform.select({
  ios: ["product_1", "product_2", "product_3"],
  android: ["8", "6", "2"],
  default: [],
}) as string[];

const SUBSCRIPTION_LIST = Platform.select({
  ios: ["sub_1", "sub_2"],
  android: ["4"],
  default: [],
}) as string[];

type Props = {
  isAutoIAPTracking: boolean;
};

type StoreKit1PurchaseResult = {
  productId: string;
  transactionId: string;
  quantity: number;
};

type StoreKit1PurchaseModule = {
  requestPurchase: (productId: string) => Promise<StoreKit1PurchaseResult>;
  finishTransaction: (
    transactionId: string,
    productId: string,
  ) => Promise<void>;
};

const storeKit1PurchaseModule = (
  NativeModules as { StoreKit1Purchase?: StoreKit1PurchaseModule }
).StoreKit1Purchase;

const logIapError = (context: string, error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error
  ) {
    console.log({
      message: `[${String(error.code)}]: ${String(error.message)}`,
      error,
    });
    return;
  }

  console.log({ message: context, error });
};

const IAPTab: React.FC<Props> = ({ isAutoIAPTracking }) => {
  const [inAppProductList, setInAppProductList] = useState<reactIAP.Product[]>(
    [],
  );
  const [subsProductList, setSubsProductList] = useState<
    reactIAP.ProductSubscription[]
  >([]);
  const [usesStoreKit2, setUsesStoreKit2] = useState(false);
  const [isIapConnected, setIsIapConnected] = useState(false);
  const [isPurchaseListenerReady, setIsPurchaseListenerReady] = useState(false);
  const processingPurchaseKeys = useRef(new Set<string>());
  const productListsRef = useRef({
    inAppProducts: inAppProductList,
    subscriptions: subsProductList,
  });
  const autoIapTrackingRef = useRef(isAutoIAPTracking);
  productListsRef.current = {
    inAppProducts: inAppProductList,
    subscriptions: subsProductList,
  };
  autoIapTrackingRef.current = isAutoIAPTracking;

  const canUseIap = (operation: string) => {
    if (isIapConnected && isPurchaseListenerReady) {
      return true;
    }

    console.log(
      `Cannot ${operation}: IAP connection or listener is not ready.`,
    );
    return false;
  };

  const getPrice = useCallback(
    (productId: string): JustTrackSdk.Money | null => {
      const { inAppProducts, subscriptions } = productListsRef.current;
      const product = [...inAppProducts, ...subscriptions].find(
        (item) => item.id === productId,
      );

      if (
        product?.price == null ||
        !Number.isFinite(product.price) ||
        product.currency.length === 0
      ) {
        return null;
      }

      return new JustTrackSdk.Money(product.price, product.currency);
    },
    [],
  );

  const handleCompletedPurchase = useCallback(
    async (purchaseResult: reactIAP.Purchase) => {
      if (purchaseResult.purchaseState !== "purchased") {
        console.log("Ignoring purchase update that is not completed", {
          productId: purchaseResult.productId,
          purchaseState: purchaseResult.purchaseState,
        });
        return;
      }

      const purchaseKey = [
        purchaseResult.store,
        purchaseResult.id,
        purchaseResult.productId,
        purchaseResult.transactionDate,
      ].join(":");
      if (processingPurchaseKeys.current.has(purchaseKey)) {
        console.log("Skipping duplicate purchase update", {
          productId: purchaseResult.productId,
          transactionId: purchaseResult.id,
        });
        return;
      }
      processingPurchaseKeys.current.add(purchaseKey);

      const isSubscription = SUBSCRIPTION_LIST.includes(
        purchaseResult.productId,
      );

      try {
        if (Platform.OS === "ios") {
          const quantity =
            "quantityIOS" in purchaseResult
              ? (purchaseResult.quantityIOS ?? purchaseResult.quantity)
              : purchaseResult.quantity;

          console.log("Forwarding completed StoreKit 2 purchase", {
            productId: purchaseResult.productId,
            transactionId: purchaseResult.id,
            quantity,
          });
          await JustTrackSdk.forwardTransaction(
            purchaseResult.productId,
            new JustTrackSdk.IOSTransaction(purchaseResult.id, quantity),
          );
        } else if (!autoIapTrackingRef.current) {
          const token = purchaseResult.purchaseToken;
          const money = getPrice(purchaseResult.productId);
          if (token == null || money == null) {
            throw new Error(
              `Unable to forward Android purchase ${purchaseResult.productId}: missing token or price.`,
            );
          }

          await JustTrackSdk.forwardTransaction(
            purchaseResult.productId,
            new JustTrackSdk.AndroidTransaction(
              token,
              money,
              isSubscription
                ? JustTrackSdk.ProductType.SUBS
                : JustTrackSdk.ProductType.INAPP,
            ),
          );
        }

        await reactIAP.finishTransaction({
          purchase: purchaseResult,
          isConsumable: !isSubscription,
        });
        console.log("Purchase forwarded and finished", {
          productId: purchaseResult.productId,
          transactionId: purchaseResult.id,
        });
      } catch (error) {
        processingPurchaseKeys.current.delete(purchaseKey);
        throw error;
      }
    },
    [getPrice],
  );

  useEffect(() => {
    let isActive = true;
    let didConnect = false;

    setIsIapConnected(false);
    setIsPurchaseListenerReady(false);

    if (Platform.OS === "ios" && !usesStoreKit2) {
      reactIAP
        .endConnection()
        .catch((error) => logIapError("disconnect StoreKit 2", error))
        .then(() => {
          if (!isActive) {
            return;
          }
          if (storeKit1PurchaseModule == null) {
            logIapError(
              "initialize StoreKit 1",
              new Error("StoreKit1Purchase native module is unavailable."),
            );
            return;
          }
          setIsIapConnected(true);
          setIsPurchaseListenerReady(true);
        });

      return () => {
        isActive = false;
      };
    }

    const purchaseUpdateSubscription = reactIAP.purchaseUpdatedListener(
      (purchaseResult) => {
        handleCompletedPurchase(purchaseResult).catch((error) =>
          logIapError("handle completed purchase", error),
        );
      },
    );
    const purchaseErrorSubscription = reactIAP.purchaseErrorListener((error) =>
      logIapError("purchase update", error),
    );

    const init = async () => {
      try {
        const connected = await reactIAP.initConnection();
        if (!connected) {
          throw new Error("Failed to initialize the IAP connection.");
        }
        didConnect = true;
        if (!isActive) {
          return;
        }
        setIsIapConnected(true);
        setIsPurchaseListenerReady(true);
      } catch (error) {
        logIapError("initialize IAP connection", error);
        return;
      }

      try {
        const [fetchedProducts, fetchedSubscriptions] = await Promise.all([
          reactIAP.fetchProducts({ skus: PRODUCT_LIST, type: "in-app" }),
          reactIAP.fetchProducts({ skus: SUBSCRIPTION_LIST, type: "subs" }),
        ]);

        const products = (fetchedProducts ?? []).filter(
          (product): product is reactIAP.Product => product.type === "in-app",
        );
        const subscriptions = (fetchedSubscriptions ?? []).filter(
          (product): product is reactIAP.ProductSubscription =>
            product.type === "subs",
        );

        console.log(
          "IAP in-app products fetched:",
          products.map((product) => product.id),
        );
        console.log(
          "IAP subscriptions fetched:",
          subscriptions.map((product) => product.id),
        );

        if (isActive) {
          setInAppProductList(products);
          setSubsProductList(subscriptions);
        }
      } catch (error) {
        logIapError("load IAP products", error);
      }
    };
    const initializationPromise = init();

    return () => {
      isActive = false;
      purchaseUpdateSubscription.remove();
      purchaseErrorSubscription.remove();
      initializationPromise
        .then(() => {
          if (didConnect) {
            return reactIAP.endConnection();
          }
          return undefined;
        })
        .catch((error) => logIapError("end IAP connection", error));
    };
  }, [handleCompletedPurchase, usesStoreKit2]);

  const consumeAll = async () => {
    if (!canUseIap("consume purchases")) {
      return;
    }

    try {
      const purchases = await reactIAP.getAvailablePurchases();
      for (const purchaseResult of purchases) {
        await handleCompletedPurchase(purchaseResult);
      }
    } catch (error) {
      logIapError("consume all purchases", error);
    }
  };

  const purchaseWithStoreKit1 = async (productId: string) => {
    if (!isAutoIAPTracking) {
      Alert.alert(
        "Automatic tracking required",
        "StoreKit 1 is tested through justtrack automatic purchase tracking. Enable automatic IAP tracking when starting the example app.",
      );
      return;
    }
    if (storeKit1PurchaseModule == null) {
      throw new Error("StoreKit1Purchase native module is unavailable.");
    }

    const result = await storeKit1PurchaseModule.requestPurchase(productId);
    console.log("StoreKit 1 purchase completed; automatic tracking notified", {
      productId: result.productId,
      transactionId: result.transactionId,
      quantity: result.quantity,
    });
    await storeKit1PurchaseModule.finishTransaction(
      result.transactionId,
      result.productId,
    );
    console.log("StoreKit 1 transaction finished", {
      productId: result.productId,
      transactionId: result.transactionId,
    });
  };

  const purchase = async (skus: string[]) => {
    if (!canUseIap("purchase product")) {
      return;
    }

    const sku = skus[0];
    if (sku == null) {
      return;
    }

    try {
      if (Platform.OS === "ios" && !usesStoreKit2) {
        await purchaseWithStoreKit1(sku);
        return;
      }

      const installId = await JustTrackSdk.getInstallInstanceId();

      if (Platform.OS === "android") {
        await reactIAP.requestPurchase({
          type: "in-app",
          request: {
            google: {
              skus,
              obfuscatedAccountIdAndroid: installId,
            },
          },
        });
      } else {
        await reactIAP.requestPurchase({
          type: "in-app",
          request: {
            apple: {
              sku,
              appAccountToken: installId,
            },
          },
        });
      }
    } catch (error) {
      logIapError("purchase", error);
    }
  };

  const subscribe = async (sku: string, offerToken?: string) => {
    if (!canUseIap("purchase subscription")) {
      return;
    }

    try {
      if (Platform.OS === "ios" && !usesStoreKit2) {
        await purchaseWithStoreKit1(sku);
        return;
      }

      if (Platform.OS === "android") {
        if (offerToken == null) {
          console.log("Android subscription must contain an offer token.");
          return;
        }

        await reactIAP.requestPurchase({
          type: "subs",
          request: {
            google: {
              skus: [sku],
              subscriptionOffers: [{ sku, offerToken }],
            },
          },
        });
      } else {
        const installId = await JustTrackSdk.getInstallInstanceId();
        await reactIAP.requestPurchase({
          type: "subs",
          request: {
            apple: {
              sku,
              appAccountToken: installId,
            },
          },
        });
      }
    } catch (error) {
      logIapError("subscribe", error);
    }
  };

  const showStoreKit1SelectionDialog = (
    productIds: string[],
    onSelect: (productId: string) => void,
  ) => {
    Alert.alert(
      "Pick an Option",
      "Choose a StoreKit 1 product:",
      productIds.map((productId) => ({
        text: productId,
        onPress: () => onSelect(productId),
        style: "default",
      })),
      { cancelable: true },
    );
  };

  const showIAPListSelectionDialog = (productList: reactIAP.Product[]) => {
    if (productList.length === 0) {
      Alert.alert("No products available", "Check the IAP fetch logs.");
      return;
    }

    Alert.alert(
      "Pick an Option",
      "Choose an option:",
      productList.map((product) => ({
        text: `${product.id} - ${product.description}`,
        onPress: () => handleInAppProductSelected(product),
        style: "default",
      })),
      {
        cancelable: true,
      },
    );
  };

  const showSubsListSelectionDialog = (
    productList: reactIAP.ProductSubscription[],
  ) => {
    if (productList.length === 0) {
      Alert.alert("No subscriptions available", "Check the IAP fetch logs.");
      return;
    }

    Alert.alert(
      "Pick an Option",
      "Choose an option:",
      productList.map((product) => ({
        text: `${product.id} - ${product.description}`,
        onPress: () => handleSubsSelected(product),
        style: "default",
      })),
      {
        cancelable: true,
      },
    );
  };

  const handleInAppProductSelected = (product: reactIAP.Product) => {
    purchase([product.id]);
  };

  const handleSubsSelected = (product: reactIAP.ProductSubscription) => {
    if (product.platform === "android") {
      const offerToken = product.subscriptionOffers[0]?.offerTokenAndroid;
      subscribe(product.id, offerToken ?? undefined);
    } else {
      subscribe(product.id);
    }
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>IAP</Text>
      <View>
        <View style={globalStyles.tab}>
          <Button
            title="Purchase InApp"
            disabled={!isIapConnected || !isPurchaseListenerReady}
            onPress={() =>
              Platform.OS === "ios" && !usesStoreKit2
                ? showStoreKit1SelectionDialog(PRODUCT_LIST, (productId) =>
                    purchase([productId]),
                  )
                : showIAPListSelectionDialog(inAppProductList)
            }
          />
        </View>

        <View style={globalStyles.tab}>
          <Button
            title="Purchase Subs"
            disabled={!isIapConnected || !isPurchaseListenerReady}
            onPress={() =>
              Platform.OS === "ios" && !usesStoreKit2
                ? showStoreKit1SelectionDialog(SUBSCRIPTION_LIST, (productId) =>
                    subscribe(productId),
                  )
                : showSubsListSelectionDialog(subsProductList)
            }
          />
        </View>

        <View style={globalStyles.tab}>
          <Button
            title="Consume All"
            disabled={
              !isIapConnected ||
              !isPurchaseListenerReady ||
              (Platform.OS === "ios" && !usesStoreKit2)
            }
            onPress={() => consumeAll()}
          />
        </View>

        {Platform.OS === "android" && (
          <View style={globalStyles.tab}>
            <Text>
              Android: After purchase there should be a log from the sdk. Under
              tag = "JustTrackSdk"
            </Text>
          </View>
        )}

        {Platform.OS === "ios" && (
          <View style={globalStyles.tab}>
            <Checkbox
              label="Use StoreKit 2"
              initialValue={usesStoreKit2}
              onValueChange={setUsesStoreKit2}
            />
            <Text>
              Active purchase API: {usesStoreKit2 ? "StoreKit 2" : "StoreKit 1"}
            </Text>
            <Text>Steps:</Text>
            <Text>
              1. Make sure to adjust the scheme in Xcode to use
              "SyncedProducts.storekit".
            </Text>
            <Text>
              2. StoreKit 1 uses the native SKPaymentQueue test bridge and
              justtrack automatic tracking. StoreKit 2 uses RN-IAP and explicit
              transaction forwarding.
            </Text>
            <Text>
              3. Look for a log with the event name
              "jt_purchase_product_success" or
              "jt_purchase_subscription_success".
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default IAPTab;
