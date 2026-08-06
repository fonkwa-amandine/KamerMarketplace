package cm.kamer.marketplace.service;

import cm.kamer.marketplace.dto.UserProfileRequest;
import cm.kamer.marketplace.dto.UserSyncRequest;
import cm.kamer.marketplace.model.User;
import cm.kamer.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    /**
     * Called by the gateway after first successful Firebase OTP login.
     * Creates the user if they don't exist, or updates phone if needed (upsert).
     */
    @Transactional
    public User syncUser(UserSyncRequest req) {
        return userRepository.findById(req.firebaseUid())
            .map(existing -> {
                existing.setPhone(req.phone());
                if (req.displayName() != null && existing.getDisplayName() == null) {
                    existing.setDisplayName(req.displayName());
                }
                return userRepository.save(existing);
            })
            .orElseGet(() -> userRepository.save(
                User.builder()
                    .firebaseUid(req.firebaseUid())
                    .phone(req.phone())
                    .displayName(req.displayName())
                    .build()
            ));
    }

    @Transactional(readOnly = true)
    public User getByUid(String uid) {
        return userRepository.findById(uid)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + uid));
    }

    @Transactional
    public User updateProfile(String uid, UserProfileRequest req) {
        User user = getByUid(uid);
        if (req.displayName() != null) user.setDisplayName(req.displayName());
        if (req.city() != null) user.setCity(req.city());
        if (req.bio() != null) user.setBio(req.bio());
        return userRepository.save(user);
    }
}
