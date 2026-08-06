package cm.kamer.marketplace.controller;

import cm.kamer.marketplace.dto.PagedResponse;
import cm.kamer.marketplace.model.Listing;
import cm.kamer.marketplace.model.User;
import cm.kamer.marketplace.repository.ListingRepository;
import cm.kamer.marketplace.repository.UserRepository;
import cm.kamer.marketplace.repository.AdminUserRepository;
import cm.kamer.marketplace.repository.CategoryRepository;
import cm.kamer.marketplace.security.GatewayAuthToken;
import cm.kamer.marketplace.service.ForbiddenException;
import cm.kamer.marketplace.service.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")   // every endpoint in this controller requires ROLE_ADMIN
public class AdminController {

    private final UserRepository userRepository;
    private final ListingRepository listingRepository;
    private final CategoryRepository categoryRepository;
    private final AdminUserRepository adminUserRepository;

    // ── Dashboard stats ────────────────────────────────────────
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        long totalUsers     = userRepository.count();
        long totalListings  = listingRepository.countByStatus(Listing.ListingStatus.ACTIVE);
        long totalCategories = categoryRepository.count();

        return ResponseEntity.ok(Map.of(
            "totalUsers",        totalUsers,
            "activeListings",    totalListings,
            "totalCategories",   totalCategories,
            "newUsersThisWeek",  0,   // extend with a proper query if needed
            "newListingsThisWeek", 0
        ));
    }

    // ── Me (admin identity check) ──────────────────────────────
    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")   // any authenticated user — admin flag returned in payload
    public ResponseEntity<Map<String, Object>> me() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        String uid = auth instanceof GatewayAuthToken t ? t.getUid() : "";
        return ResponseEntity.ok(Map.of("uid", uid, "isAdmin", isAdmin));
    }

    // ── Users ──────────────────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<PagedResponse<User>> users(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        var pageable = PageRequest.of(page, Math.min(size, 100), Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(PagedResponse.from(userRepository.findAll(pageable)));
    }

    @PatchMapping("/users/{uid}/active")
    public ResponseEntity<User> setUserActive(@PathVariable String uid,
                                               @RequestBody Map<String, Boolean> body) {
        User user = userRepository.findById(uid)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + uid));
        user.setActive(body.getOrDefault("active", true));
        return ResponseEntity.ok(userRepository.save(user));
    }

    // ── Listings ───────────────────────────────────────────────
    @GetMapping("/listings")
    public ResponseEntity<?> listings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        var pageable = PageRequest.of(page, Math.min(size, 100), Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(listingRepository.findAll(pageable));
    }

    @PatchMapping("/listings/{id}/status")
    public ResponseEntity<?> setListingStatus(@PathVariable Long id,
                                               @RequestBody Map<String, String> body) {
        Listing listing = listingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Listing not found: " + id));
        listing.setStatus(Listing.ListingStatus.valueOf(body.get("status")));
        return ResponseEntity.ok(listingRepository.save(listing));
    }

    @DeleteMapping("/listings/{id}")
    public ResponseEntity<Void> deleteListing(@PathVariable Long id) {
        Listing listing = listingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Listing not found: " + id));
        listing.setStatus(Listing.ListingStatus.DELETED);
        listingRepository.save(listing);
        return ResponseEntity.noContent().build();
    }
}
