package cm.kamer.marketplace.service;

import cm.kamer.marketplace.dto.ListingRequest;
import cm.kamer.marketplace.dto.ListingResponse;
import cm.kamer.marketplace.dto.PagedResponse;
import cm.kamer.marketplace.model.*;
import cm.kamer.marketplace.repository.CategoryRepository;
import cm.kamer.marketplace.repository.ListingRepository;
import cm.kamer.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Value("${app.guest-listing-limit:3}")
    private int guestLimit;

    @Value("${app.pagination.default-page-size:20}")
    private int defaultPageSize;

    /**
     * Search listings.
     * If callerUid is null (unauthenticated guest), returns only guestLimit results.
     */
    @Transactional(readOnly = true)
    public PagedResponse<ListingResponse> search(
            Long categoryId, String city, String query,
            int page, int size, String callerUid) {

        boolean isGuest = (callerUid == null);
        int effectiveSize = isGuest ? guestLimit : Math.min(size, 100);
        int effectivePage = isGuest ? 0 : page;

        PageRequest pageable = PageRequest.of(
            effectivePage, effectiveSize, Sort.by(Sort.Direction.DESC, "createdAt")
        );

        Page<Listing> results = listingRepository.search(categoryId, city, query, pageable);
        Page<ListingResponse> mapped = results.map(ListingResponse::from);
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public ListingResponse getById(Long id) {
        Listing listing = listingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Listing not found: " + id));
        return ListingResponse.from(listing);
    }

    @Transactional
    public ListingResponse create(ListingRequest req, String sellerUid) {
        if (req.imageUrls().size() < 3) {
            throw new ValidationException("Au moins 3 photos sont requises.");
        }

        User seller = userRepository.findById(sellerUid)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + sellerUid));

        Category category = categoryRepository.findById(req.categoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + req.categoryId()));

        Listing listing = Listing.builder()
            .title(req.title())
            .description(req.description())
            .price(req.price())
            .condition(mapCondition(req.condition()))
            .city(req.city())
            .category(category)
            .seller(seller)
            .images(new ArrayList<>())
            .build();

        // Attach images in order — position 0 is the cover
        for (int i = 0; i < req.imageUrls().size(); i++) {
            listing.getImages().add(ListingImage.builder()
                .listing(listing)
                .cloudinaryUrl(req.imageUrls().get(i))
                .publicId("")
                .position(i)
                .build());
        }

        return ListingResponse.from(listingRepository.save(listing));
    }

    @Transactional
    public ListingResponse update(Long id, ListingRequest req, String callerUid) {
        Listing listing = listingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Listing not found: " + id));

        if (!listing.getSeller().getFirebaseUid().equals(callerUid)) {
            throw new ForbiddenException("Vous ne pouvez pas modifier cette annonce.");
        }

        listing.setTitle(req.title());
        listing.setDescription(req.description());
        listing.setPrice(req.price());
        listing.setCondition(mapCondition(req.condition()));
        listing.setCity(req.city());

        if (req.imageUrls() != null && !req.imageUrls().isEmpty()) {
            if (req.imageUrls().size() < 3) {
                throw new ValidationException("Au moins 3 photos sont requises.");
            }
            listing.getImages().clear();
            for (int i = 0; i < req.imageUrls().size(); i++) {
                listing.getImages().add(ListingImage.builder()
                    .listing(listing)
                    .cloudinaryUrl(req.imageUrls().get(i))
                    .publicId("")
                    .position(i)
                    .build());
            }
        }

        return ListingResponse.from(listingRepository.save(listing));
    }

    @Transactional
    public void delete(Long id, String callerUid) {
        Listing listing = listingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Listing not found: " + id));

        if (!listing.getSeller().getFirebaseUid().equals(callerUid)) {
            throw new ForbiddenException("Vous ne pouvez pas supprimer cette annonce.");
        }

        listing.setStatus(Listing.ListingStatus.DELETED);
        listingRepository.save(listing);
    }

    private Listing.Condition mapCondition(String raw) {
        return switch (raw) {
            case "Neuf" -> Listing.Condition.NEUF;
            case "Très bon état" -> Listing.Condition.TRES_BON_ETAT;
            case "Bon état" -> Listing.Condition.BON_ETAT;
            case "État correct" -> Listing.Condition.ETAT_CORRECT;
            case "Pour pièces" -> Listing.Condition.POUR_PIECES;
            default -> throw new ValidationException("État invalide: " + raw);
        };
    }
}
