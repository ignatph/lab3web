package ru.rmntim.jsf.model;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "point_results")
public class PointResult implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private double x;
    
    @Column(nullable = false)
    private double y;
    
    @Column(nullable = false)
    private double r;
    
    @Column(nullable = false)
    private boolean hit;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "execution_micros", nullable = false)
    private long executionMicros;

    public PointResult() {
    }

    public PointResult(double x,
                       double y,
                       double r,
                       boolean hit,
                       LocalDateTime createdAt,
                       long executionMicros) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.createdAt = createdAt;
        this.executionMicros = executionMicros;
    }

    public static PointResult create(double x,
                                     double y,
                                     double r,
                                     boolean hit,
                                     long executionMicros,
                                     LocalDateTime createdAt) {
        return new PointResult(x, y, r, hit, createdAt, executionMicros);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public double getX() {
        return x;
    }

    public void setX(double x) {
        this.x = x;
    }

    public double getY() {
        return y;
    }

    public void setY(double y) {
        this.y = y;
    }

    public double getR() {
        return r;
    }

    public void setR(double r) {
        this.r = r;
    }

    public boolean isHit() {
        return hit;
    }

    public void setHit(boolean hit) {
        this.hit = hit;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public long getExecutionMicros() {
        return executionMicros;
    }

    public void setExecutionMicros(long executionMicros) {
        this.executionMicros = executionMicros;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        PointResult that = (PointResult) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
