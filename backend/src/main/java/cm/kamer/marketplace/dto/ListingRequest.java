package cm.kamer.marketplace.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public record ListingRequest(
    @NotBlank @Size(min = 5, max = 100)
    String title,

    @NotBlank @Size(min = 20, max = 2000)
    String description,

    @NotNull @Positive
    BigDecimal price,

    @NotBlank
    String condition,

    @NotBlank @Size(max = 60)
    String city,

    @NotNull @Positive
    Long categoryId,

    @NotNull @Size(min = 3, max = 5, message = "Au moins 3 photos sont requises (maximum 5).")
    List<@NotBlank String> imageUrls
) {}
