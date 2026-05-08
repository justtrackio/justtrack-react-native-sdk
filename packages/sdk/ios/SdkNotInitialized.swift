import Foundation

class SdkNotInitialized: NSError {
    init() {
        let userInfo: [String: Any]? = [
            NSLocalizedFailureReasonErrorKey: "SDK has not yet been initialized.",
        ]
        super.init(
            domain: "io.justtrack.rn.ios",
            code: 1001,
            userInfo: userInfo
        )
    }

    required init?(coder: NSCoder) {
        super.init(coder: coder)
    }
}
