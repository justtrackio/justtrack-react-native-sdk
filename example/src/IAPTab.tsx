import React, { useEffect, useState } from "react";
import { Alert, Text, View, Platform, Button } from "react-native";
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

const IAPTab: React.FC<Props> = ({ isAutoIAPTracking }) => {
  const [inAppProductList, setInAppProductList] = useState<reactIAP.Product[]>(
    [],
  );
  const [subsProductList, setSubsProductList] = useState<
    reactIAP.Subscription[]
  >([]);
  const [usesStoreKit2, setUsesStoreKit2] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await reactIAP.initConnection();

        if (Platform.OS === "android") {
          await reactIAP.flushFailedPurchasesCachedAsPendingAndroid();
        } else {
          await reactIAP.clearTransactionIOS();
        }

        await getInAppProducts();
        await getSubscriptionProducts();
      } catch (error) {
        if (error instanceof reactIAP.PurchaseError) {
          console.log({ message: `[${error.code}]: ${error.message}`, error });
        } else {
          console.log({ message: "finishTransaction", error });
        }
      }
    };
    init();

    return () => {
      reactIAP.endConnection();
    };
  }, []);

  const getInAppProducts = async () => {
    try {
      const products = await reactIAP.getProducts({ skus: PRODUCT_LIST });
      setInAppProductList(products);
    } catch (error) {
      console.log({ message: "getInAppProduct", error });
    }
  };

  const getSubscriptionProducts = async () => {
    try {
      const subs = await reactIAP.getSubscriptions({
        skus: SUBSCRIPTION_LIST,
      });
      setSubsProductList(subs);
    } catch (error) {
      console.log({ message: "getSubscriptionProducts", error });
    }
  };

  const consumeAll = async () => {
    try {
      const purchases = await reactIAP.getAvailablePurchases();
      for (const purchase of purchases) {
        await reactIAP.finishTransaction({ purchase, isConsumable: true });
      }
    } catch (error) {
      console.log({ message: "consumeAll", error });
    }
  };

  const purchase = async (skus: string[]) => {
    try {
      if (Platform.OS === "android") {
        const installId = await JustTrackSdk.getInstallInstanceId();
        const requestedPurchase = await reactIAP.requestPurchase({
          skus,
          obfuscatedAccountIdAndroid: installId,
        });

        if (!isAutoIAPTracking) {
          if (Array.isArray(requestedPurchase)) {
            for (const p of requestedPurchase) {
              const productId = p.productId;
              const token = p.purchaseToken;
              const money = getPrice(p.productId);

              if (token == null || money == null) {
                return;
              }
              console.log("manually forwarding IAP");
              await JustTrackSdk.forwardTransaction(
                productId,
                new JustTrackSdk.AndroidTransaction(
                  token,
                  money,
                  JustTrackSdk.ProductType.INAPP,
                ),
              );
            }
          } else if (requestedPurchase != null) {
            const productId = requestedPurchase.productId;
            const token = requestedPurchase.purchaseToken;
            const money = getPrice(requestedPurchase.productId);

            if (token == null || money == null) {
              return;
            }
            console.log("manually forwarding IAP");
            await JustTrackSdk.forwardTransaction(
              productId,
              new JustTrackSdk.AndroidTransaction(
                token,
                money,
                JustTrackSdk.ProductType.INAPP,
              ),
            );
          }
        }
      } else {
        const requestedPurchase = await reactIAP.requestPurchase({
          sku: skus[0],
        });
        if (usesStoreKit2 && requestedPurchase) {
          if (Array.isArray(requestedPurchase)) {
            for (const p of requestedPurchase) {
              const transactionId = p.transactionId || "";
              const productId = p.productId;
              await JustTrackSdk.forwardTransaction(
                productId,
                new JustTrackSdk.IOSTransaction(transactionId, 1),
              );
            }
          } else {
            const transactionId = requestedPurchase.transactionId || "";
            const productId = requestedPurchase.productId;
            await JustTrackSdk.forwardTransaction(
              productId,
              new JustTrackSdk.IOSTransaction(transactionId, 1),
            );
          }
        }
      }
    } catch (error) {
      if (error instanceof reactIAP.PurchaseError) {
        console.log({ message: `[${error.code}]: ${error.message}`, error });
      } else {
        console.log({ message: "purchase", error });
      }
    }
  };

  const subscribe = async (sku: reactIAP.Sku, offerToken?: string) => {
    try {
      if (Platform.OS === "android") {
        if (offerToken != null) {
          const requestedSubscription = await reactIAP.requestSubscription({
            sku,
            subscriptionOffers: [{ sku, offerToken }],
          });

          if (!isAutoIAPTracking) {
            if (Array.isArray(requestedSubscription)) {
              for (const p of requestedSubscription) {
                const productId = p.productId;
                const token = p.purchaseToken;
                const money = getPrice(p.productId);

                if (token == null || money == null) {
                  return;
                }
                console.log("manually forwarding SUBS");
                await JustTrackSdk.forwardTransaction(
                  productId,
                  new JustTrackSdk.AndroidTransaction(
                    token,
                    money,
                    JustTrackSdk.ProductType.SUBS,
                  ),
                );
              }
            } else if (requestedSubscription != null) {
              const productId = requestedSubscription.productId;
              const token = requestedSubscription.purchaseToken;
              const money = getPrice(requestedSubscription.productId);

              if (token == null || money == null) {
                return;
              }
              console.log("manually forwarding SUBS");
              await JustTrackSdk.forwardTransaction(
                productId,
                new JustTrackSdk.AndroidTransaction(
                  token,
                  money,
                  JustTrackSdk.ProductType.SUBS,
                ),
              );
            }
          }
        } else {
          console.log("Android subscription must contain offerToken.");
        }
      } else {
        const requestedSubscription = await reactIAP.requestSubscription({
          sku: sku,
        });

        if (usesStoreKit2 && requestedSubscription) {
          if (Array.isArray(requestedSubscription)) {
            for (const p of requestedSubscription) {
              const transactionId = p.transactionId || "";
              const productId = p.productId;
              await JustTrackSdk.forwardTransaction(
                productId,
                new JustTrackSdk.IOSTransaction(transactionId, 1),
              );
            }
          } else {
            const transactionId = requestedSubscription.transactionId || "";
            const productId = requestedSubscription.productId;
            await JustTrackSdk.forwardTransaction(
              productId,
              new JustTrackSdk.IOSTransaction(transactionId, 1),
            );
          }
        }
      }
    } catch (error) {
      if (error instanceof reactIAP.PurchaseError) {
        console.log({ message: `[${error.code}]: ${error.message}`, error });
      } else {
        console.log({ message: "subscribe", error });
      }
    }
  };

  const getPrice = (productId: string): JustTrackSdk.Money | null => {
    for (const product of inAppProductList) {
      if (product.productId === productId) {
        const productAndroid = product as reactIAP.ProductAndroid;
        const revenue =
          Number(
            productAndroid.oneTimePurchaseOfferDetails?.priceAmountMicros,
          ) / 1_000_000;
        const currency =
          productAndroid.oneTimePurchaseOfferDetails?.priceCurrencyCode;

        if (currency == null || revenue == null) {
          return null;
        } else {
          return new JustTrackSdk.Money(revenue, currency);
        }
      }
    }

    for (const sub of subsProductList) {
      if (sub.productId === productId) {
        const subAndroid = sub as reactIAP.SubscriptionAndroid;
        const pricingPhase =
          subAndroid.subscriptionOfferDetails[0].pricingPhases
            .pricingPhaseList[0];
        const revenue = Number(pricingPhase.priceAmountMicros) / 1_000_000;
        const currency = pricingPhase.priceCurrencyCode;

        return new JustTrackSdk.Money(revenue, currency);
      }
    }

    return null;
  };

  const showIAPListSelectionDialog = (productList: reactIAP.Product[]) => {
    if (productList == null) {
      return;
    }

    Alert.alert(
      "Pick an Option",
      "Choose an option:",
      productList.map((product, _) => ({
        text: `${product.productId} - ${product.description}`,
        onPress: () => handleInAppProductSelected(product),
        style: "default",
      })),
      {
        cancelable: true,
      },
    );
  };

  const showSubsListSelectionDialog = (
    productList: reactIAP.Subscription[],
  ) => {
    if (productList == null) {
      return;
    }

    Alert.alert(
      "Pick an Option",
      "Choose an option:",
      productList.map((product, _) => ({
        text: `${product.productId} - ${product.description}`,
        onPress: () => handleSubsSelected(product),
        style: "default",
      })),
      {
        cancelable: true,
      },
    );
  };

  const handleInAppProductSelected = async (product: reactIAP.Product) => {
    purchase([product.productId]);
  };

  const handleSubsSelected = async (product: reactIAP.Subscription) => {
    if (Platform.OS === "android") {
      const subscriptionAndroidProduct =
        product as reactIAP.SubscriptionAndroid;
      subscribe(
        subscriptionAndroidProduct.productId,
        subscriptionAndroidProduct.subscriptionOfferDetails[0].offerToken,
      );
    } else {
      const subscriptionIOSProduct = product as reactIAP.SubscriptionIOS;
      subscribe(subscriptionIOSProduct.productId);
    }
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>IAP</Text>
      <View>
        <View style={globalStyles.tab}>
          <Button
            title="Purchase InApp"
            onPress={() => showIAPListSelectionDialog(inAppProductList)}
          />
        </View>

        <View style={globalStyles.tab}>
          <Button
            title="Purchase Subs"
            onPress={() => showSubsListSelectionDialog(subsProductList)}
          />
        </View>

        <View style={globalStyles.tab}>
          <Button title="Consume All" onPress={() => consumeAll()} />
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
              onValueChange={(value) => setUsesStoreKit2(value)}
            />
            <Text>Steps:</Text>
            <Text>
              1. Make sure to adjust scheme in Xcode to use our
              "SyncedProducts.storekit"
            </Text>
            <Text>
              2. After purchase look for a log that show event sent with the
              name "jt_purchase_product_success" or
              "jt_purchase_subscription_success"
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default IAPTab;
