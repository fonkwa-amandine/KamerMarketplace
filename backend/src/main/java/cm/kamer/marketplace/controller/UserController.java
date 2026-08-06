package cm.kamer.marketplace.controller;

import cm.kamer.marketplace.dto.UserProfileRequest;
import cm.kamer.marketplace.dto.UserSyncRequest;
import cm.kamer.marketplace.model.User;
import cm.kamer.marketplace.security.GatewayAuthToken;
import cm.kamer.marketplace.service.ForbiddenException;
import cm.kamer.marketplace.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /** Called by the frontend right after first OTP login to register the user in Postgres. */
    @PostMapping("/sync")
    public ResponseEntity<User> sync(@Valid @RequestBody UserSyncRequest req) {
        return ResponseEntity.ok(userService.syncUser(req));
    }

    @GetMapping("/me")
    public ResponseEntity<User> me() {
        String uid = requireCallerUid();
        return ResponseEntity.ok(userService.getByUid(uid));
    }

    @PutMapping("/me")
    public ResponseEntity<User> updateProfile(@Valid @RequestBody UserProfileRequest req) {
        String uid = requireCallerUid();
        return ResponseEntity.ok(userService.updateProfile(uid, req));
    }

    private String requireCallerUid() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof GatewayAuthToken token) return token.getUid();
        throw new ForbiddenException("Authentication required.");
    }
}
