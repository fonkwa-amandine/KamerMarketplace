package cm.kamer.marketplace.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "listing_images")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ListingImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "listing_id", nullable = false)
    private Listing listing;

    @Column(name = "cloudinary_url", nullable = false)
    private String cloudinaryUrl;

    @Column(name = "public_id", nullable = false)
    private String publicId;

    // Position in the listing (0 = cover photo)
    @Column(nullable = false)
    private int position;
}
