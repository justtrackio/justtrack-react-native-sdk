import Foundation
import React
import JustTrackSDK

@objc(RCTJustTrackSdkInternalBridgeBase)
class RCTJustTrackSdkInternalBridgeBase: RCTEventEmitter {
	private static var mSdk: JustTrackSdk?

    private func getInstance() throws -> JustTrackSdk {
		guard let sdk = Self.mSdk else {
            throw SdkNotInitialized()
        }

        return sdk
    }

    @objc(initSdk:
          applicationId:
          applicationVersionName:
          applicationVersionCode:
          trackingId:
          trackingProvider:
          inactivityTimeFrame:
          reAttributionTimeFrame:
          reFetchReAttributionDelaySeconds:
          userId:
          automaticInAppPurchaseTracking:
          manualStart:
          loggingEnabled:
          serverUrl:
          enableConnectionTracking:
          resolve:
          reject:
    )
    func initSdk(
        _ apiToken: String,
        applicationId: String?,
        applicationVersionName: String?,
        applicationVersionCode: String?,
        trackingId: String?,
        trackingProvider: String?,
        inactivityTimeFrame: Double,
        reAttributionTimeFrame: Double,
        reFetchReAttributionDelaySeconds: Double,
        userId: String?,
        automaticInAppPurchaseTracking: Bool,
        manualStart: Bool,
        loggingEnabled: Bool,
        serverUrl: String?,
        enableConnectionTracking: Bool,
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock) -> Void {
            DispatchQueue.main.async {
                do {
                    var builder = JustTrackSdkBuilder(apiToken: apiToken)

                    if let applicationId {
                        builder = try builder.set(bundleId: applicationId)
                    }

                    if let applicationVersionName, let applicationVersionCode {
                        builder = try builder.set(applicationVersion: applicationVersionName, versionCode: applicationVersionCode)
                    }

                    if let trackingId, let trackingProvider {
                        builder = try builder.set(trackingId: trackingId, trackingProvider: trackingProvider)
                    }

                    if inactivityTimeFrame > 0 {
                        builder = builder.set(inactivityTimeFrameHours: Int(inactivityTimeFrame))
                    }

                    if reAttributionTimeFrame > 0 {
                        builder = builder.set(reAttributionTimeFrameDays: Int(reAttributionTimeFrame))
                    }

                    // we transform reFetchReAttributionDelaySeconds in javascript:
                    // negative -> -1
                    // not set ->  -2
                    if reFetchReAttributionDelaySeconds > -2 {
                        builder = builder.set(reFetchReAttributionDelaySeconds: Int(reFetchReAttributionDelaySeconds))
                    }

                    if let userId {
                        builder = try builder.set(userId: userId)
                    }

                    builder = builder.set(automaticInAppPurchaseTracking: automaticInAppPurchaseTracking)
                    builder = builder.set(platformType: .reactNative)

                    builder = builder.set(manualStart: manualStart)
                    builder = builder.set(isLoggingEnabled: loggingEnabled)
                    builder = builder.set(enableConnectionTracking: enableConnectionTracking)

                    if let serverUrl {
                        builder = try builder.set(serverUrl: serverUrl)
                    }

                    let sdk = try builder.build()
                    Self.mSdk = sdk

                    _ = sdk.register(attributionListener: { attributionResponse in
                        self.onAttributionReceived(attributionResponse: attributionResponse)
                    })

                    _ = sdk.register(preliminaryRetargetingParametersListener: { response in
                        self.onPreliminaryRetargetingParameterReceived(response: response)
                    })

                    _ = sdk.register(retargetingParametersListener: { response in
                        self.onRetargetingParameterReceived(response: response)
                    })

                    resolve(nil)
                } catch {
                    Self.rejectWithError(rejecter: reject, exception: error)
                }
            }
        }

    @objc(start:reject:)
    func start(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            sdk.start()
            resolve(true)
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(stop:reject:)
    func stop(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            sdk.stop()
            resolve(true)
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(anonymize:reject:)
    func anonymize(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            sdk.anonymize().observe(using: { anonymizeResult in
                switch anonymizeResult {
                    case .failure(let error):
                        Self.rejectWithError(rejecter: reject, exception: error)
                    case .success(let result):
                        resolve(true)
                }
            })
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(isRunning:reject:)
    func isRunning(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            resolve(sdk.isRunning())
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(getAttribution:reject:)
    func getAttribution(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            sdk.attribution.observe(using: { attributionResult in
                switch attributionResult {
                    case .failure(let error):
                        Self.rejectWithError(rejecter: reject, exception: error)
                    case .success(let result):
                        let data = self.serializeAttribution(response: result)
                        resolve(data)
                }
            })
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(getInstallInstanceId:reject:)
    func getInstallInstanceId(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            sdk.getInstallInstanceId().observe { result in
                switch result {
                    case let .failure(error):
                         Self.rejectWithError(rejecter: reject, exception: error)
                    case let .success(installInstanceId):
                        resolve(installInstanceId)
                }
            }
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(publishEvent:dimensions:value:unit:currency:resolve:reject:)
    func publishEvent(
        _ eventName: String,
        dimensions: Dictionary<String, String>,
        value: Double,
        unit: String?,
        currency: String?,
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock) -> Void {
            do {
                let sdk = try getInstance()
                var appEvent = AppEvent(eventName)
                if let unit {
                    switch unit {
                        case "count":
                        appEvent = appEvent.set(count: value)
                    case "seconds":
                        appEvent = appEvent.set(seconds: value)
                    case "milliseconds":
                        appEvent = appEvent.set(milliseconds: value)
                    default:
                        break
                    }
                }


                if let currency {
                    appEvent = appEvent.set(money: Money(value: value, currency: currency))
                }


                for (key, value) in dimensions {
                    appEvent = appEvent.add(dimension: key, value: value)
                }

                sdk.publish(event: appEvent).observe(using: { result in
                    switch result {
                    case .failure(let error):
                        Self.rejectWithError(rejecter: reject, exception: error)
                    case .success:
                        resolve(nil)
                    }
                })
            } catch {
                Self.rejectWithError(rejecter: reject, exception: error)
            }
        }

    @objc(forwardAdImpression:
          sdkName:
          network:
          placement:
          testGroup:
          segmentName:
          instanceName:
          bundleId:
          value:
          currency:
          resolve:
          reject:)
    func forwardAdImpression(
        _ adUnitName: String,
        sdkName: String,
        network: String?,
        placement: String?,
        testGroup: String?,
        segmentName: String?,
        instanceName: String?,
        bundleId: String?,
        value: Double,
        currency: String?,
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock) -> Void {
            do {
                let sdk = try getInstance()
                var adUnit: AdUnit?
                switch (adUnitName) {
                case "banner":
                    adUnit = .banner
                case "interstitial":
                    adUnit = .interstitial
                case "rewarded":
                    adUnit = .rewarded
                case "rewarded_interstitial":
                    adUnit = .rewardedInterstitial
                case "app_open":
                    adUnit = .appOpen
                case "native":
                    adUnit = .native
                default:
                    adUnit = nil
                }

                var adImpression: AdImpression
                if let adUnit {
                    adImpression = AdImpression(unit: adUnit, sdkName: sdkName)
                } else {
                    adImpression = AdImpression(unit: adUnitName, sdkName: sdkName)
                }

                if let currency {
                    adImpression = adImpression.set(revenue: Money(value: value, currency: currency))
                }

                adImpression = adImpression
                    .set(network: network)
                    .set(placement: placement)
                    .set(testGroup: testGroup)
                    .set(segmentName: segmentName)
                    .set(instanceName: instanceName)
                    .set(bundleId: bundleId)

               sdk.forward(adImpression: adImpression).observe(using: { result in
                   switch result {
                   case .failure(let error):
                       Self.rejectWithError(rejecter: reject, exception: error)
                   case .success:
                       resolve(nil)
                   }
               })
            } catch {
                Self.rejectWithError(rejecter: reject, exception: error)
            }
        }

    @objc(getAdvertiserIdInfo:reject:)
    func getAdvertiserIdInfo(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            sdk.getAdvertiserIdInfo().observe { result in
                switch result {
                    case let .failure(error):
                         Self.rejectWithError(rejecter: reject, exception: error)
                    case let .success(advertiserIdInfo):
                        let result = self.serializeAdvertiserIdInfo(advertiserIdInfo: advertiserIdInfo)
                        resolve(result)
                }
            }
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(setAutomaticInAppPurchaseTracking:resolve:reject:)
    func setAutomaticInAppPurchaseTracking(
        _ automaticInAppPurchaseTracking: Bool,
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock) -> Void {
            do {
                let sdk = try getInstance()
                sdk.set(automaticInAppPurchaseTracking: automaticInAppPurchaseTracking)
                resolve(nil)
            } catch {
                Self.rejectWithError(rejecter: reject, exception: error)
            }
        }

    @objc(setUserId:resolve:reject:)
    func setUserId(_ userId: String, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        do {
            let sdk = try getInstance()
            sdk.set(userId: userId).observe(using: { result in
                switch result {
                case .failure(let error):
                    Self.rejectWithError(rejecter: reject, exception: error)
                case .success:
                    resolve(nil)
                }
            })
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(setFirebaseAppInstanceId:resolve:reject:)
    func setFirebaseAppInstanceId(_ firebaseAppInstanceId: String, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        do {
            let sdk = try getInstance()
            sdk.set(firebaseAppInstanceId: firebaseAppInstanceId).observe(using: { result in
                switch result {
                case .failure(let error):
                    Self.rejectWithError(rejecter: reject, exception: error)
                case .success:
                    resolve(nil)
                }
            })
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(setGlobalDimension0:resolve:reject:)
    func setGlobalDimension0(_ value: String?, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        do {
            let sdk = try getInstance()
            sdk.set(globalDimension0: value)
            resolve(nil)
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(setGlobalDimension1:resolve:reject:)
    func setGlobalDimension1(_ value: String?, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        do {
            let sdk = try getInstance()
            sdk.set(globalDimension1: value)
            resolve(nil)
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(setGlobalDimension2:resolve:reject:)
    func setGlobalDimension2(_ value: String?, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        do {
            let sdk = try getInstance()
            sdk.set(globalDimension2: value)
            resolve(nil)
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(setExperimentVariant:variant:tags:happenedAtMs:resolve:reject:)
    func setExperimentVariant(
        _ experiment: String,
        variant: String,
        tags: [String]?,
        happenedAtMs: Double,
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) -> Void {
        do {
            let sdk = try getInstance()

            let happenedAt: Date = Date(timeIntervalSince1970: happenedAtMs / 1000.0)

            sdk.setExperimentVariant(experiment: experiment, variant: variant, tags: tags ?? [], happenedAt: happenedAt).observe(using: { result in
                switch result {
                    case .failure(let error):
                        Self.rejectWithError(rejecter: reject, exception: error)
                    case .success(let result):
                        resolve(true)
                }
            })
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(getRetargetingParameters:reject:)
    func getRetargetingParameters(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            sdk.retargetingParameters.observe(using: { retargetingParams in
                switch retargetingParams {
                case .failure(let error):
                    Self.rejectWithError(rejecter: reject, exception: error)
                case .success(let result):
                    let data = self.serializeRetargetingParameter(retargetingParameter: result)
                    resolve(data)
                }
            })
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(getPreliminaryRetargetingParameters:reject:)
    func getPreliminaryRetargetingParameters(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) -> Void {
        do {
            let sdk = try getInstance()
            resolve(serializePreliminaryRetargetingParameters(parameters: sdk.preliminaryRetargetingParameters))
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(forwardTransaction:iOSTransactionId:iOSQuantity:androidToken:androidValue:androidCurrency:androidProductType:resolve:reject:)
    func forwardTransaction(
        _ productId: String,
        iOSTransactionId: String?,
        iOSQuantity: String?,
        androidToken: String?,
        androidValue: String?,
        androidCurrency: String?,
        androidProductType: String?,
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) -> Void {
        enum ForwardingStoreKit2TransactionError: Error {
            var localizedDescription: String {
                "`forwardTransaction:productId:quantity:resolve:rejecter:` is only supported on iOS 15.0 and above"
            }

            case notSupported
        }
        if #available(iOS 15.0, *) {
            if let transactionId = iOSTransactionId,
            let quantity = iOSQuantity,
            let convertedQuantity = Int(quantity) {
                do {
                    let sdk = try getInstance()
                    sdk.forward(transactionId: transactionId, productId: productId, quantity: convertedQuantity)
                    resolve(nil)
                } catch {
                    Self.rejectWithError(rejecter: reject, exception: error)
                }
            } else {
                enum MissingDataTransactionError: Error {
                    var localizedDescription: String {
                        "`forwardTransaction:productId:quantity:resolve:rejecter:` missing information for forwarding transaction"
                    }

                    case notSupported
                }

                Self.rejectWithError(rejecter: reject, exception: MissingDataTransactionError.notSupported)
            }
        } else {
            Self.rejectWithError(rejecter: reject, exception: ForwardingStoreKit2TransactionError.notSupported)
        }
    }

    @objc(remoteConfigFetch:reject:)
    func remoteConfigFetch(
        _ resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) -> Void {
        do {
            let sdk = try getInstance()
            sdk.remoteConfig.fetch { error in
                if let error {
                    Self.rejectWithError(rejecter: reject, exception: error)
                } else {
                    resolve(nil)
                }
            }
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(remoteConfigActivate:resolve:reject:)
    func remoteConfigActivate(
        _ experimentIds: [String],
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) -> Void {
        do {
            let sdk = try getInstance()
            sdk.remoteConfig.activate(experimentIds: experimentIds) { error in
                if let error {
                    Self.rejectWithError(rejecter: reject, exception: error)
                } else {
                    resolve(nil)
                }
            }
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(remoteConfigFetchAndActivate:reject:)
    func remoteConfigFetchAndActivate(
        _ resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) -> Void {
        do {
            let sdk = try getInstance()
            sdk.remoteConfig.fetchAndActivate { error in
                if let error {
                    Self.rejectWithError(rejecter: reject, exception: error)
                } else {
                    resolve(nil)
                }
            }
        } catch {
            Self.rejectWithError(rejecter: reject, exception: error)
        }
    }

    @objc(remoteConfigSetConfig:)
    func remoteConfigSetConfig(_ minFetchIntervalInSeconds: Double) {
        guard let sdk = Self.mSdk else {
            return
        }
        let settings = JusttrackRemoteConfigSettings(minFetchIntervalInSec: minFetchIntervalInSeconds)
        sdk.remoteConfig.setConfig(settings)
    }

    @objc(remoteConfigGetAll)
    func remoteConfigGetAll() -> [[String: Any]]? {
        guard let sdk = Self.mSdk else {
            return nil
        }
        return sdk.remoteConfig.allAssignments.map { serializeAssignment($0) }
    }

    @objc(remoteConfigGetAssignment:)
    func remoteConfigGetAssignment(_ configKey: String) -> [String: Any]? {
        guard let sdk = Self.mSdk else {
            return nil
        }
        if let assignment = sdk.remoteConfig.get(configKey: configKey) {
            return serializeAssignment(assignment)
        }
        return nil
    }

    @objc(remoteConfigGetString:)
    func remoteConfigGetString(_ configKey: String) -> String? {
        guard let sdk = Self.mSdk else {
            return nil
        }
        return sdk.remoteConfig.getString(configKey: configKey)
    }

    @objc(remoteConfigGetBoolean:)
    func remoteConfigGetBoolean(_ configKey: String) -> NSNumber? {
        guard let sdk = Self.mSdk else {
            return nil
        }
        if let value = sdk.remoteConfig.getBool(configKey: configKey) {
            return NSNumber(value: value)
        }
        return nil
    }

    @objc(remoteConfigGetNumber:)
    func remoteConfigGetNumber(_ configKey: String) -> NSNumber? {
        guard let sdk = Self.mSdk else {
            return nil
        }
        if let value = sdk.remoteConfig.getDouble(configKey: configKey) {
            return NSNumber(value: value)
        }
        return nil
    }

    private func serializeAssignment(_ assignment: JusttrackExperimentAssignment) -> [String: Any] {
        return [
            "experimentId": assignment.experimentId,
            "configKey": assignment.configKey,
            "configValue": assignment.configValue,
            "isPending": assignment.isPending
        ]
    }

    private var nextCallbackId: Int = 0
    private let callbackIdQueue = DispatchQueue(label: "callbackIdQueue")

    private func getNextCallbackId() -> Int {
        return callbackIdQueue.sync { [weak self] in
            guard let self = self else { return -1 }
            self.nextCallbackId += 1
            return self.nextCallbackId
        }
    }

    private func serializePreliminaryRetargetingParameters(parameters: PreliminaryRetargetingParameters?) -> [String: Any]? {
        guard var baseMap = serializeRetargetingParameter(retargetingParameter: parameters), let parameters else{
            return nil
        }

        let callbackId = getNextCallbackId()
        baseMap["callbackId"] = callbackId
        parameters.validate().observe(using: { response in
            switch response {
            case .success(let result):
                var params: [String: Any] = [:]
                params["attribution"] = self.serializeAttribution(response: result.attributionResponse)
                params["valid"] = result.isValid
                params["parameters"] = self.serializeRetargetingParameter(retargetingParameter: result.validParameters)
                params["callbackId"] = callbackId
                self.sendEvent(withName: "justTrackPreliminaryRetargetingParametersValidated", body: params)
            case .failure(let error):
                var params: [String: Any] = [:]
                let message = "\(type(of: error)): '\(error.localizedDescription)'"
                params["exception"] = message
                params["callbackId"] = callbackId
                self.sendEvent(withName: "justTrackPreliminaryRetargetingParametersValidationFailed", body: params)
            }
        })

        return baseMap
    }

    private func serializeAttribution(response: AttributionResponse) -> [String: Any] {
        var result: [String: Any] = [:]
        result["userType"] = response.userType
        result["channel"] = serializeChannel(channel: response.channel)
        result["campaign"] = serializeCampaign(campaign: response.campaign)
        result["partner"] = serializePartner(partner: response.partner)
        result["sourceId"] = response.sourceId
        result["sourceBundleId"] = response.sourceBundleId
        result["sourcePlacement"] = response.sourcePlacement
        result["adsetId"] = response.adsetId
        result["isRedownload"] = response.isRedownload

        result["createdAt"] = response.createdAt.timeIntervalSince1970 * 1000

        return result
    }

    private func serializeCampaign(campaign: Campaign) -> [String: Any] {
        var result: [String: Any] = [:]
        result["type"] = campaign.type
        result["id"] = campaign.id
        result["name"] = campaign.name
        result["isOrganic"] = campaign.isOrganic

        return result
    }

    private func serializeChannel(channel: Channel) -> [String: Any] {
        var result: [String: Any] = [:]
        result["incent"] = channel.isIncent
        result["id"] = channel.id
        result["name"] = channel.name

        return result
    }

    private func serializePartner(partner: Partner) -> [String: Any] {
        var result: [String: Any] = [:]
        result["id"] = partner.id
        result["name"] = partner.name

        return result
    }

    private func serializeAdvertiserIdInfo(advertiserIdInfo: AdvertiserIdInfo) -> [String: Any] {
        var result: [String: Any] = [:]
        result["advertiserId"] = advertiserIdInfo.advertiserId
        result["limitedAdTracking"] = advertiserIdInfo.isLimitedAdTracking

        return result
    }

    private func serializeRetargetingParameter(retargetingParameter: RetargetingParameters?) -> [String: Any]? {
        if let params = retargetingParameter{
            var resultMap : [String: Any] = [:]
            resultMap["wasAlreadyInstalled"] = params.wasAlreadyInstalled
            resultMap["uri"] = params.url?.absoluteString
            resultMap["parameters"] = params.parameters
            resultMap["promotion"] = params.promotionParameter

            return resultMap
        }else{
            return nil
        }
    }

    private func onAttributionReceived(attributionResponse: AttributionResponse) {
        let result = serializeAttribution(response: attributionResponse)
        self.sendEvent(withName: "justTrackAttribution", body: result)
    }

    private func onRetargetingParameterReceived(response: RetargetingParameters) {
        let result = serializeRetargetingParameter(retargetingParameter: response)
        self.sendEvent(withName: "justTrackRetargetingParameters", body: result)
    }

    private func onPreliminaryRetargetingParameterReceived(response: PreliminaryRetargetingParameters) {
        let params = serializePreliminaryRetargetingParameters(parameters: response)
        self.sendEvent(withName: "justTrackPreliminaryRetargetingParameters", body: params)
    }

    private static func rejectWithError(rejecter reject: RCTPromiseRejectBlock, exception error: Error) {
        reject("EUNSPECIFIED", "\(error._domain): \(error.justTrackGetErrorDescription())", error)
    }

    @objc override
    static func requiresMainQueueSetup() -> Bool {
        return true
    }

    @objc override
    func constantsToExport() -> [AnyHashable : Any]! {
        return [:]
    }

    override func supportedEvents() -> [String]! {
        return [
            "justTrackAttribution",
            "justTrackPreliminaryRetargetingParameters",
            "justTrackRetargetingParameters",
            "justTrackPreliminaryRetargetingParametersValidated",
            "justTrackPreliminaryRetargetingParametersValidationFailed"
        ]
    }
}
