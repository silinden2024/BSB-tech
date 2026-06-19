package com.example.data.repository

import com.example.data.local.BookDao
import com.example.data.local.FavoriteDao
import com.example.data.local.ProgressDao
import com.example.data.local.QuizResultDao
import com.example.data.model.*
import kotlinx.coroutines.flow.Flow
import java.util.UUID

class BookRepository(
    private val bookDao: BookDao,
    private val progressDao: ProgressDao,
    private val quizResultDao: QuizResultDao,
    private val favoriteDao: FavoriteDao
) {

    val allBooks: Flow<List<BookEntity>> = bookDao.getAllBooksFlow()

    fun getBooksByLevel(level: String): Flow<List<BookEntity>> = bookDao.getBooksByLevelFlow(level)

    fun getBooksBySubject(subject: String): Flow<List<BookEntity>> = bookDao.getBooksBySubjectFlow(subject)

    fun searchBooks(query: String): Flow<List<BookEntity>> = bookDao.searchBooksFlow(query)

    fun getFavorites(email: String): Flow<List<FavoriteEntity>> = favoriteDao.getFavoritesByEmailFlow(email)

    fun getReadingProgress(email: String): Flow<List<ProgressEntity>> = progressDao.getProgressByEmailFlow(email)

    fun getQuizResults(email: String): Flow<List<QuizResultEntity>> = quizResultDao.getResultsByEmailFlow(email)

    fun getAllQuizResults(): Flow<List<QuizResultEntity>> = quizResultDao.getAllResultsFlow()

    suspend fun getBookById(id: String): BookEntity? = bookDao.getBookById(id)

    suspend fun uploadCourse(
        title: String,
        author: String,
        level: String,
        subject: String,
        description: String,
        pages: Int,
        teacherEmail: String
    ): Boolean {
        if (title.isBlank() || level.isBlank() || subject.isBlank()) return false
        val newBook = BookEntity(
            id = "course_" + UUID.randomUUID().toString().take(8),
            title = title,
            author = author,
            educationalLevel = level,
            subject = subject,
            description = description,
            pageCount = pages,
            downloadCount = 0,
            rating = 5.0f,
            isPremium = false,
            userUploadedByEmail = teacherEmail,
            isCustomUploaded = true
        )
        bookDao.insertBook(newBook)
        return true
    }

    suspend fun deleteBook(book: BookEntity) {
        bookDao.deleteBook(book)
    }

    suspend fun simulateDownload(bookId: String) {
        val book = bookDao.getBookById(bookId) ?: return
        val updated = book.copy(downloadCount = book.downloadCount + 1)
        bookDao.insertBook(updated)
    }

    suspend fun updateProgress(email: String, bookId: String, page: Int, total: Int) {
        val mappedProgress = progressDao.getProgressForBook(email, bookId)
        val progress = if (mappedProgress != null) {
            mappedProgress.copy(readPages = page, totalPages = total, lastReadTime = System.currentTimeMillis())
        } else {
            ProgressEntity(email = email, bookId = bookId, readPages = page, totalPages = total)
        }
        progressDao.insertProgress(progress)
    }

    suspend fun isBookFavorite(email: String, bookId: String): Boolean {
        return favoriteDao.getFavorite(email, bookId) != null
    }

    suspend fun toggleFavorite(email: String, bookId: String): Boolean {
        val existing = favoriteDao.getFavorite(email, bookId)
        return if (existing != null) {
            favoriteDao.deleteFavorite(email, bookId)
            false
        } else {
            favoriteDao.insertFavorite(FavoriteEntity(email = email, bookId = bookId))
            true
        }
    }

    suspend fun saveQuizResult(email: String, quizTitle: String, subject: String, score: Int, total: Int) {
        val result = QuizResultEntity(
            email = email,
            quizTitle = quizTitle,
            subject = subject,
            score = score,
            totalQuestions = total
        )
        quizResultDao.insertResult(result)
    }
}
