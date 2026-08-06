package cm.kamer.marketplace.service;

import cm.kamer.marketplace.dto.CategoryRequest;
import cm.kamer.marketplace.model.Category;
import cm.kamer.marketplace.repository.AdminUserRepository;
import cm.kamer.marketplace.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final AdminUserRepository adminUserRepository;

    @Transactional(readOnly = true)
    public List<Category> findAll() {
        return categoryRepository.findAll();
    }

    @Transactional
    public Category create(CategoryRequest req, String creatorUid) {
        if (categoryRepository.existsByNameIgnoreCase(req.name())) {
            throw new ConflictException("Une catégorie avec ce nom existe déjà.");
        }
        return categoryRepository.save(
            Category.builder()
                .name(req.name())
                .icon(req.icon())
                .description(req.description())
                .createdBy(creatorUid)
                .build()
        );
    }

    @Transactional
    public Category update(Long id, CategoryRequest req, String requesterUid) {
        Category cat = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));

        // Creator or admin can edit
        boolean isAdmin = adminUserRepository.existsByFirebaseUid(requesterUid);
        if (!isAdmin && (cat.getCreatedBy() == null || !cat.getCreatedBy().equals(requesterUid))) {
            throw new ForbiddenException("Vous ne pouvez pas modifier cette catégorie.");
        }

        if (req.name() != null) cat.setName(req.name());
        if (req.icon() != null) cat.setIcon(req.icon());
        if (req.description() != null) cat.setDescription(req.description());
        return categoryRepository.save(cat);
    }

    @Transactional
    public void delete(Long id, String requesterUid) {
        Category cat = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        boolean isAdmin = adminUserRepository.existsByFirebaseUid(requesterUid);
        if (!isAdmin && (cat.getCreatedBy() == null || !cat.getCreatedBy().equals(requesterUid))) {
            throw new ForbiddenException("Vous ne pouvez pas supprimer cette catégorie.");
        }
        categoryRepository.delete(cat);
    }
}
