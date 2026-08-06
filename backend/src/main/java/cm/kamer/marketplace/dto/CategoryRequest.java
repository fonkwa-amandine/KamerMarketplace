package cm.kamer.marketplace.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
    @NotBlank @Size(min = 2, max = 60)
    String name,

    @Size(max = 10)
    String icon,

    @Size(max = 200)
    String description
) {}
