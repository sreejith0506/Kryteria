package com.kryteria.backend.repository;

import com.kryteria.backend.entity.ScreeningEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ScreeningRepository extends JpaRepository<ScreeningEntity, String> {

    List<ScreeningEntity> findByUser_IdOrderByCreatedAtDesc(String userId);

    Optional<ScreeningEntity> findByIdAndUser_Id(String id, String userId);

    void deleteByIdAndUser_Id(String id, String userId);

    void deleteByUser_Id(String userId);
}
