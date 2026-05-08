// import React, { useState } from "react";
// import { View, Text, Button, TextInput } from "react-native";
// import { IronSource, IronSourceBannerOptions } from "ironsource-mediation";
// import { registerAdapter as registerIronsourceAdapter } from "justtrack-adapter-ironsource";
// import globalStyles from "./styles";
// import { getIronsourceAppKey } from "./localConfig.generated";

// const IronsourceLegacyPage: React.FC = () => {
//   const [isInitialized, setInitialized] = useState(false);
//   const [inputCustomUserId, setInputCustomUserId] = useState<string>("");

//   const init = async () => {
//     const customUserId = inputCustomUserId.trim() === "" ? null : inputCustomUserId;
//     registerIronsourceAdapter(customUserId);
//     const ironsourceAppKey = getIronsourceAppKey();

//     if (!ironsourceAppKey) {
//       console.warn(
//         "No IronSource app key configured. Please set ironsourceAppKey inside local.properties.",
//       );
//       return;
//     }

//     await IronSource.init(ironsourceAppKey, ["REWARDED_VIDEO", "INTERSTITIAL", "BANNER"]);
//     setInitialized(true);
//     console.log("Ironsource Initialized");
//     loadBanner();
//   };

//   const loadBanner = async () => {
//     const bannerOptions: IronSourceBannerOptions = {
//       position: "BOTTOM", // IronSourceBannerPositionOption
//       sizeDescription: "BANNER", // IronSourceBannerSize
//     };
//     IronSource.loadBanner(bannerOptions);
//   };

//   const loadReward = async () => {
//     if (!isInitialized) {
//       console.log("Initialize Ironsource first");
//       return;
//     }

//     IronSource.showRewardedVideo();
//   };

//   const loadInterstitial = async () => {
//     if (!isInitialized) {
//       console.log("Initialize Ironsource first");
//       return;
//     }
//     IronSource.showInterstitial();
//   };

//   return (
//     <View style={globalStyles.container}>
//       <Text style={globalStyles.title}>Ironsource</Text>
//       <TextInput
//         style={globalStyles.input}
//         placeholder="Custom User Id"
//         value={inputCustomUserId}
//         onChangeText={setInputCustomUserId}
//       />
//       <View style={globalStyles.tab}>
//         <Button title="Initialize" onPress={() => init()} />
//       </View>
//       <View style={globalStyles.tab}>
//         <Button title="Reward Ads" onPress={() => loadReward()} />
//       </View>
//       <View style={globalStyles.tab}>
//         <Button title="Interstitial Ads" onPress={() => loadInterstitial()} />
//       </View>
//     </View>
//   );
// };

// export default IronsourceLegacyPage;
