package com.example.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.io.Serializable

@Entity(tableName = "users")
data class UserEntity(
    @PrimaryKey val email: String,
    val name: String,
    val role: String, // "Élève", "Enseignant", "Administrateur"
    val schoolLevel: String, // "Primaire", "Collège", "Lycée", "Université"
    val score: Int = 0,
    val badgesJoined: String = "Premier Pas" // Comma-separated list e.g., "Premier Pas, Savant"
) : Serializable

@Entity(tableName = "books")
data class BookEntity(
    @PrimaryKey val id: String,
    val title: String,
    val author: String,
    val educationalLevel: String, // "Primaire", "Collège", "Lycée", "Université"
    val subject: String, // "Mathématiques", "Physique", "Chimie", "Biologie", "Français", "Anglais", "Histoire", "Géographie", "Philosophie", "Informatique"
    val description: String,
    val pageCount: Int,
    val downloadCount: Int = 0,
    val rating: Float = 4.5f,
    val isPremium: Boolean = false,
    val userUploadedByEmail: String? = null, // if uploaded by a teacher
    val isCustomUploaded: Boolean = false
) : Serializable

@Entity(tableName = "reading_progress")
data class ProgressEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val email: String,
    val bookId: String,
    val readPages: Int,
    val totalPages: Int,
    val lastReadTime: Long = System.currentTimeMillis()
)

@Entity(tableName = "quiz_results")
data class QuizResultEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val email: String,
    val quizTitle: String,
    val subject: String,
    val score: Int,
    val totalQuestions: Int,
    val timestamp: Long = System.currentTimeMillis()
)

@Entity(tableName = "favorites")
data class FavoriteEntity(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val email: String,
    val bookId: String
)
