package cm.kamer.marketplace.repository;

import cm.kamer.marketplace.model.Listing;
import cm.kamer.marketplace.model.Listing.ListingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ListingRepository extends JpaRepository<Listing, Long>,
        JpaSpecificationExecutor<Listing> {

    Page<Listing> findByStatus(ListingStatus status, Pageable pageable);

    long countByStatus(ListingStatus status);

    Page<Listing> findBySellerFirebaseUidAndStatus(String sellerUid, ListingStatus status, Pageable pageable);

    @Query("""
        SELECT l FROM Listing l
        JOIN FETCH l.seller
        JOIN FETCH l.category
        WHERE l.status = 'ACTIVE'
          AND (:categoryId IS NULL OR l.category.id = :categoryId)
          AND (:city IS NULL OR LOWER(l.city) = LOWER(:city))
          AND (:query IS NULL OR LOWER(l.title) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(l.description) LIKE LOWER(CONCAT('%', :query, '%')))
        ORDER BY l.createdAt DESC
    """)
    Page<Listing> search(
        @Param("categoryId") Long categoryId,
        @Param("city") String city,
        @Param("query") String query,
        Pageable pageable
    );
}
