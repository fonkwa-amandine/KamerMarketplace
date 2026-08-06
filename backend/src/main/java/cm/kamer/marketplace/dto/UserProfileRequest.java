package cm.kamer.marketplace.dto;

import jakarta.validation.constraints.Size;

public record UserProfileRequest(
    @Size(max = 60) String displayName,
    @Size(max = 60) String city,
    @Size(max = 300) String bio
) {}
