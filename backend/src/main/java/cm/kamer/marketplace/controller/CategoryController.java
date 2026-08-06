package cm.kamer.marketplace.controller;

import cm.kamer.marketplace.dto.CategoryRequest;
import cm.kamer.marketplace.model.Category;
import cm.kamer.marketplace.security.GatewayAuthToken;
import cm.kamer.marketplace.service.CategoryService;
import cm.kamer.marketplace.service.ForbiddenException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<List<Category>> getAll() {
        return ResponseEntity.ok(categoryService.findAll());
    }

    @PostMapping
    public ResponseEntity<Category> create(@Valid @RequestBody CategoryRequest req) {
        String uid = requireCallerUid();
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.create(req, uid));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Category> update(@PathVariable Long id,
                                            @Valid @RequestBody CategoryRequest req) {
        String uid = requireCallerUid();
        return ResponseEntity.ok(categoryService.update(id, req, uid));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        String uid = requireCallerUid();
        categoryService.delete(id, uid);
        return ResponseEntity.noContent().build();
    }

    private String requireCallerUid() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof GatewayAuthToken token) return token.getUid();
        throw new ForbiddenException("Authentication required.");
    }
}
