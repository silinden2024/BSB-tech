package com.example.data.repository

import com.example.data.local.UserDao
import com.example.data.model.UserEntity
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class UserRepository(private val userDao: UserDao) {

    private val _currentUser = MutableStateFlow<UserEntity?>(null)
    val currentUser: StateFlow<UserEntity?> = _currentUser.asStateFlow()

    suspend fun login(email: String): Boolean {
        // Simple authentication check against the local Room DB
        val user = userDao.getUserByEmail(email)
        return if (user != null) {
            _currentUser.value = user
            true
        } else {
            false
        }
    }

    suspend fun signUp(email: String, name: String, role: String, schoolLevel: String): Boolean {
        if (email.isBlank() || name.isBlank()) return false
        val existing = userDao.getUserByEmail(email)
        if (existing != null) return false // User already exists

        val newUser = UserEntity(
            email = email,
            name = name,
            role = role,
            schoolLevel = schoolLevel,
            score = 10, // Starting bonus
            badgesJoined = "Premier Pas"
        )
        userDao.insertUser(newUser)
        _currentUser.value = newUser
        return true
    }

    suspend fun updateProfile(name: String, schoolLevel: String): Boolean {
        val user = _currentUser.value ?: return false
        val updated = user.copy(name = name, schoolLevel = schoolLevel)
        userDao.insertUser(updated)
        _currentUser.value = updated
        return true
    }

    suspend fun awardPoints(pointsOfScore: Int, badgeToGrant: String? = null) {
        val user = _currentUser.value ?: return
        val newScore = user.score + pointsOfScore
        var newBadges = user.badgesJoined

        if (badgeToGrant != null && !user.badgesJoined.split(", ").contains(badgeToGrant)) {
            newBadges = if (newBadges.isEmpty()) badgeToGrant else "$newBadges, $badgeToGrant"
        }

        // Automatic badge awards
        if (newScore >= 100 && !newBadges.split(", ").contains("Savant")) {
            newBadges = "$newBadges, Savant"
        }
        if (newScore >= 200 && !newBadges.split(", ").contains("Expert")) {
            newBadges = "$newBadges, Expert"
        }

        val updated = user.copy(score = newScore, badgesJoined = newBadges)
        userDao.insertUser(updated)
        _currentUser.value = updated
    }

    fun logout() {
        _currentUser.value = null
    }

    // Direct registration for Firebase Google Sign-In simulations
    suspend fun loginOrCreateGoogleUser(email: String, name: String): Boolean {
        var user = userDao.getUserByEmail(email)
        if (user == null) {
            user = UserEntity(
                email = email,
                name = name,
                role = "Élève",
                schoolLevel = "Lycée",
                score = 20,
                badgesJoined = "Premier Pas, Google Connect"
            )
            userDao.insertUser(user)
        }
        _currentUser.value = user
        return true
    }
}
