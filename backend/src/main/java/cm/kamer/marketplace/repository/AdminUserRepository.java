package cm.kamer.marketplace.repository;

import cm.kamer.marketplace.model.AdminUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdminUserRepository extends JpaRepository<AdminUser, String> {
    boolean existsByFirebaseUid(String firebaseUid);
}
