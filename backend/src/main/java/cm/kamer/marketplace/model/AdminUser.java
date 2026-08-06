package cm.kamer.marketplace.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

/**
 * Stores which Firebase UIDs have the admin role.
 * Admins are added manually by a super-admin via direct DB insert or a seed script.
 */
@Entity
@Table(name = "admin_users")
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AdminUser {

    @Id
    @Column(name = "firebase_uid", nullable = false)
    private String firebaseUid;

    @CreatedDate
    @Column(name = "granted_at", nullable = false, updatable = false)
    private Instant grantedAt;
}
