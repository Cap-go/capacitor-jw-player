import UIKit

// MARK: - Close button

/// Circular close button shown over the player: 44pt hit target, SF Symbol glyph,
/// VoiceOver label and a quick press state that respects Reduce Motion.
final class PlayerCloseButton: UIButton {
    static let size: CGFloat = 44

    override init(frame: CGRect) {
        super.init(frame: frame)
        configure()
    }

    required init?(coder: NSCoder) {
        super.init(coder: coder)
        configure()
    }

    private func configure() {
        let symbolConfig = UIImage.SymbolConfiguration(pointSize: 16, weight: .semibold)
        setImage(UIImage(systemName: "xmark", withConfiguration: symbolConfig), for: .normal)
        tintColor = .white
        backgroundColor = UIColor(white: 0, alpha: 0.55)
        layer.cornerRadius = PlayerCloseButton.size / 2
        layer.cornerCurve = .continuous
        clipsToBounds = true
        accessibilityLabel = NSLocalizedString("Close", comment: "Close the video player")
        accessibilityTraits = .button
        isPointerInteractionEnabled = true
    }

    override var isHighlighted: Bool {
        didSet {
            guard isHighlighted != oldValue else { return }
            updatePressState()
        }
    }

    private func updatePressState() {
        let pressed = isHighlighted
        let reduceMotion = UIAccessibility.isReduceMotionEnabled
        let animations = {
            self.backgroundColor = UIColor(white: 0, alpha: pressed ? 0.75 : 0.55)
            if !reduceMotion {
                self.transform = pressed ? CGAffineTransform(scaleX: 0.92, y: 0.92) : .identity
            }
        }
        if pressed {
            UIView.animate(
                withDuration: 0.1,
                delay: 0,
                options: [.beginFromCurrentState, .allowUserInteraction, .curveEaseOut],
                animations: animations
            )
        } else {
            UIView.animate(
                withDuration: 0.3,
                delay: 0,
                usingSpringWithDamping: 0.7,
                initialSpringVelocity: 0,
                options: [.beginFromCurrentState, .allowUserInteraction],
                animations: animations
            )
        }
    }
}
