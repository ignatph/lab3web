package ru.rmntim.jsf.service;

import jakarta.annotation.PostConstruct;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.transaction.Transactional;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;
import ru.rmntim.jsf.model.PointResult;

@ApplicationScoped
public class ResultService implements Serializable {

    @PersistenceContext(unitName = "lab3PU")
    private transient EntityManager entityManager;

    @PostConstruct
    public void init() {
    }

    @Transactional
    public PointResult save(PointResult result) {
        if (result.getCreatedAt() == null) {
            result.setCreatedAt(LocalDateTime.now());
        }
        entityManager.persist(result);
        return result;
    }

    @Transactional
    public void deleteAll() {
        entityManager.createQuery("DELETE FROM PointResult").executeUpdate();
    }

    public List<PointResult> findAll() {
        TypedQuery<PointResult> query = entityManager.createQuery(
                "SELECT p FROM PointResult p ORDER BY p.createdAt DESC", 
                PointResult.class
        );
        return query.getResultList();
    }
}
