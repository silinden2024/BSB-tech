package com.example.data.local

import androidx.room.*
import com.example.data.model.*
import kotlinx.coroutines.flow.Flow

@Dao
interface UserDao {
    @Query("SELECT * FROM users WHERE email = :email LIMIT 1")
    suspend fun getUserByEmail(email: String): UserEntity?

    @Query("SELECT * FROM users")
    fun getAllUsersFlow(): Flow<List<UserEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertUser(user: UserEntity)

    @Update
    suspend fun updateUser(user: UserEntity)

    @Query("UPDATE users SET score = :newScore WHERE email = :email")
    suspend fun updateUserScore(email: String, newScore: Int)

    @Query("UPDATE users SET badgesJoined = :newBadges WHERE email = :email")
    suspend fun updateUserBadges(email: String, newBadges: String)

    @Delete
    suspend fun deleteUser(user: UserEntity)
}

@Dao
interface BookDao {
    @Query("SELECT * FROM books")
    fun getAllBooksFlow(): Flow<List<BookEntity>>

    @Query("SELECT * FROM books WHERE educationalLevel = :level")
    fun getBooksByLevelFlow(level: String): Flow<List<BookEntity>>

    @Query("SELECT * FROM books WHERE subject = :subject")
    fun getBooksBySubjectFlow(subject: String): Flow<List<BookEntity>>

    @Query("SELECT * FROM books WHERE title LIKE '%' || :query || '%' OR author LIKE '%' || :query || '%' OR description LIKE '%' || :query || '%'")
    fun searchBooksFlow(query: String): Flow<List<BookEntity>>

    @Query("SELECT * FROM books WHERE id = :id LIMIT 1")
    suspend fun getBookById(id: String): BookEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertBook(book: BookEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertBooks(books: List<BookEntity>)

    @Delete
    suspend fun deleteBook(book: BookEntity)
}

@Dao
interface ProgressDao {
    @Query("SELECT * FROM reading_progress WHERE email = :email")
    fun getProgressByEmailFlow(email: String): Flow<List<ProgressEntity>>

    @Query("SELECT * FROM reading_progress WHERE email = :email AND bookId = :bookId LIMIT 1")
    suspend fun getProgressForBook(email: String, bookId: String): ProgressEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProgress(progress: ProgressEntity)
}

@Dao
interface QuizResultDao {
    @Query("SELECT * FROM quiz_results WHERE email = :email ORDER BY timestamp DESC")
    fun getResultsByEmailFlow(email: String): Flow<List<QuizResultEntity>>

    @Query("SELECT * FROM quiz_results ORDER BY timestamp DESC")
    fun getAllResultsFlow(): Flow<List<QuizResultEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertResult(result: QuizResultEntity)
}

@Dao
interface FavoriteDao {
    @Query("SELECT * FROM favorites WHERE email = :email")
    fun getFavoritesByEmailFlow(email: String): Flow<List<FavoriteEntity>>

    @Query("SELECT * FROM favorites WHERE email = :email AND bookId = :bookId LIMIT 1")
    suspend fun getFavorite(email: String, bookId: String): FavoriteEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertFavorite(favorite: FavoriteEntity)

    @Query("DELETE FROM favorites WHERE email = :email AND bookId = :bookId")
    suspend fun deleteFavorite(email: String, bookId: String)
}
