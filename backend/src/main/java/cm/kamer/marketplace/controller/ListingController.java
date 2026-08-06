package cm.kamer.marketplace.controller;

import cm.kamer.marketplace.dto.ListingRequest;
import cm.kamer.marketplace.dto.ListingResponse;
import cm.kamer.marketplace.dto.PagedResponse;
import cm.kamer.marketplace.security.GatewayAuthToken;
import cm.kamer.marketplace.service.ListingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/listings")
@RequiredArgsConstructor
public class ListingController {

    private final ListingService listingService;

    @GetMapping
    public ResponseEntity<PagedResponse<ListingResponse>> search(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        String callerUid = getCallerUid();
        return ResponseEntity.ok(listingService.search(categoryId, city, q, page, size, callerUid));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ListingResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(listingService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ListingResponse> create(@Valid @RequestBody ListingRequest req) {
        String uid = requireCallerUid();
        return ResponseEntity.status(HttpStatus.CREATED).body(listingService.create(req, uid));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ListingResponse> update(@PathVariable Long id,
                                                   @Valid @RequestBody ListingRequest req) {
        String uid = requireCallerUid();
        return ResponseEntity.ok(listingService.update(id, req, uid));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        String uid = requireCallerUid();
        listingService.delete(id, uid);
        return ResponseEntity.noContent().build();
    }

    // Helpers — the gateway has already verified the token and forwarded the uid
    private String getCallerUid() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof GatewayAuthToken token) return token.getUid();
        return null;
    }

    private String requireCallerUid() {
        String uid = getCallerUid();
        if (uid == null) throw new cm.kamer.marketplace.service.ForbiddenException("Authentication required.");
        return uid;
    }
}
