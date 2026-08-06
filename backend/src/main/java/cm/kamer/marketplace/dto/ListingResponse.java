package cm.kamer.marketplace.dto;

import cm.kamer.marketplace.model.Listing;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ListingResponse(
    Long id,
    String title,
    String description,
    BigDecimal price,
    String condition,
    String city,
    String status,
    CategoryDto category,
    SellerDto seller,
    List<String> imageUrls,
    Instant createdAt
) {
    public record CategoryDto(Long id, String name, String icon) {}
    public record SellerDto(String uid, String displayName, String phone) {}

    public static ListingResponse from(Listing l) {
        return new ListingResponse(
            l.getId(),
            l.getTitle(),
            l.getDescription(),
            l.getPrice(),
            l.getCondition().name(),
            l.getCity(),
            l.getStatus().name(),
            new CategoryDto(l.getCategory().getId(), l.getCategory().getName(), l.getCategory().getIcon()),
            new SellerDto(l.getSeller().getFirebaseUid(), l.getSeller().getDisplayName(), l.getSeller().getPhone()),
            l.getImages().stream().map(img -> img.getCloudinaryUrl()).toList(),
            l.getCreatedAt()
        );
    }
}
