package cm.kamer.marketplace.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserSyncRequest(
    @NotBlank
    String firebaseUid,

    @NotBlank
    String phone,

    @Size(max = 60)
    String displayName
) {}
