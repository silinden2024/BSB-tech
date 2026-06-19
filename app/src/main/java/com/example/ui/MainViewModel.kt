package com.example.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.example.data.api.GeminiService
import com.example.data.model.*
import com.example.data.repository.BookRepository
import com.example.data.repository.UserRepository
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

class MainViewModel(
    val userRepository: UserRepository,
    val bookRepository: BookRepository
) : ViewModel() {

    // --- Authentication State ---
    val currentUser: StateFlow<UserEntity?> = userRepository.currentUser

    private val _authError = MutableStateFlow<String?>(null)
    val authError: StateFlow<String?> = _authError.asStateFlow()

    private val _authSuccessMessage = MutableStateFlow<String?>(null)
    val authSuccessMessage: StateFlow<String?> = _authSuccessMessage.asStateFlow()

    // --- Navigation ---
    private val _currentScreen = MutableStateFlow("auth_login") // "auth_login", "auth_signup", "auth_forgot", "home"
    val currentScreen: StateFlow<String> = _currentScreen.asStateFlow()

    private val _activeSubTab = MutableStateFlow("library") // "library", "tutor", "quiz", "teacher", "admin", "profile"
    val activeSubTab: StateFlow<String> = _activeSubTab.asStateFlow()

    // --- Digital Library ---
    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    private val _selectedFilterLevel = MutableStateFlow("Tous") // Tous, Primaire, Collège, Lycée, Université
    val selectedFilterLevel: StateFlow<String> = _selectedFilterLevel.asStateFlow()

    private val _selectedFilterSubject = MutableStateFlow("Tous")
    val selectedFilterSubject: StateFlow<String> = _selectedFilterSubject.asStateFlow()

    // Combined Library Books Flow
    val booksList: StateFlow<List<BookEntity>> = combine(
        bookRepository.allBooks,
        searchQuery,
        selectedFilterLevel,
        selectedFilterSubject
    ) { allBooks, query, level, subject ->
        allBooks.filter { book ->
            val matchQuery = query.isBlank() || 
                    book.title.contains(query, ignoreCase = true) || 
                    book.author.contains(query, ignoreCase = true) ||
                    book.description.contains(query, ignoreCase = true)
            
            val matchLevel = level == "Tous" || book.educationalLevel.equals(level, ignoreCase = true)
            val matchSubject = subject == "Tous" || book.subject.equals(subject, ignoreCase = true)
            
            matchQuery && matchLevel && matchSubject
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Book Detail Modal State
    private val _selectedBookDetail = MutableStateFlow<BookEntity?>(null)
    val selectedBookDetail: StateFlow<BookEntity?> = _selectedBookDetail.asStateFlow()

    private val _readingBook = MutableStateFlow<BookEntity?>(null)
    val readingBook: StateFlow<BookEntity?> = _readingBook.asStateFlow()

    private val _readingCurrentPage = MutableStateFlow(1)
    val readingCurrentPage: StateFlow<Int> = _readingCurrentPage.asStateFlow()

    // User favorites
    val favoritesList: StateFlow<List<FavoriteEntity>> = currentUser
        .flatMapLatest { user ->
            if (user != null) bookRepository.getFavorites(user.email) else flowOf(emptyList())
        }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // --- Student Space - Reading Progress & Quizzes ---
    val readingProgressList: StateFlow<List<ProgressEntity>> = currentUser
        .flatMapLatest { user ->
            if (user != null) bookRepository.getReadingProgress(user.email) else flowOf(emptyList())
        }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val quizResultsList: StateFlow<List<QuizResultEntity>> = currentUser
        .flatMapLatest { user ->
            if (user != null) bookRepository.getQuizResults(user.email) else flowOf(emptyList())
        }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // QUIZ IN PROGRESS
    private val _currentActiveQuiz = MutableStateFlow<Quiz?>(null)
    val currentActiveQuiz: StateFlow<Quiz?> = _currentActiveQuiz.asStateFlow()

    private val _quizQuestionIndex = MutableStateFlow(0)
    val quizQuestionIndex: StateFlow<Int> = _quizQuestionIndex.asStateFlow()

    private val _quizSelectedAnswerIndex = MutableStateFlow<Int?>(null)
    val quizSelectedAnswerIndex: StateFlow<Int?> = _quizSelectedAnswerIndex.asStateFlow()

    private val _quizCorrectAnswersCount = MutableStateFlow(0)
    val quizCorrectAnswersCount: StateFlow<Int> = _quizCorrectAnswersCount.asStateFlow()

    private val _quizFinished = MutableStateFlow(false)
    val quizFinished: StateFlow<Boolean> = _quizFinished.asStateFlow()

    // --- AI Tutor State ---
    private val _tutorMessages = MutableStateFlow<List<TutorMessage>>(
        listOf(
            TutorMessage(
                sender = "AI",
                content = "Bonjour ! Je suis Sékou, votre tuteur IA pour le programme guinéen. Je peux vous expliquer un cours de physique, vous poser des exercices de mathématiques ou résumer un texte d'histoire. Que souhaitez-vous étudier aujourd'hui ?"
            )
        )
    )
    val tutorMessages: StateFlow<List<TutorMessage>> = _tutorMessages.asStateFlow()

    private val _tutorIsLoading = MutableStateFlow(false)
    val tutorIsLoading: StateFlow<Boolean> = _tutorIsLoading.asStateFlow()

    // --- Admin Dashboard State ---
    val allAdminQuizResults: StateFlow<List<QuizResultEntity>> = bookRepository.getAllQuizResults()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // --- Notifications State ---
    private val _notificationsList = MutableStateFlow<List<NotificationItem>>(
        listOf(
            NotificationItem("1", "Rappel d'Examen", "Les épreuves du Baccalauréat National débutent très bientôt. Utilisez l'espace Tuteur IA pour vos fiches de révision !", System.currentTimeMillis() - 3600000, false),
            NotificationItem("2", "Nouveautés Lycée", "Le livre officiel 'SVT Terminale' a été publié par l'éditeur éducatif.", System.currentTimeMillis() - 7200000, false),
            NotificationItem("3", "Félicitations", "Bienvenue sur Guinée Livres ! Complétez votre profil pour obtenir votre premier badge.", System.currentTimeMillis() - 10800000, true)
        )
    )
    val notificationsList: StateFlow<List<NotificationItem>> = _notificationsList.asStateFlow()

    fun clearAuthErrorMessage() {
        _authError.value = null
    }

    fun clearAuthSuccessMessage() {
        _authSuccessMessage.value = null
    }

    fun setScreen(screenName: String) {
        _currentScreen.value = screenName
    }

    fun setSubTab(subTabName: String) {
        _activeSubTab.value = subTabName
        // If switching tabs, minimize open activities
        _selectedBookDetail.value = null
        _readingBook.value = null
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun setFilterLevel(level: String) {
        _selectedFilterLevel.value = level
    }

    fun setFilterSubject(subject: String) {
        _selectedFilterSubject.value = subject
    }

    // --- AUTH ACTIONS ---
    fun handleLogin(email: String, wordOfPass: String) {
        if (email.isBlank() || wordOfPass.isBlank()) {
            _authError.value = "S'il vous plaît, saisissez un email et un mot de passe valides."
            return
        }
        viewModelScope.launch {
            val success = userRepository.login(email)
            if (success) {
                _currentScreen.value = "home"
                _activeSubTab.value = "library"
                _authError.value = null
                triggerNotification("Connexion réussie", "Ravi de vous revoir sur Guinée Livres, ${currentUser.value?.name} !")
            } else {
                _authError.value = "Compte introuvable. Veuillez d'abord vous inscrire."
            }
        }
    }

    fun handleSignUp(email: String, name: String, role: String, schoolLevel: String, wordOfPass: String) {
        if (email.isBlank() || name.isBlank() || wordOfPass.isBlank()) {
            _authError.value = "Tous les champs doivent être remplis."
            return
        }
        viewModelScope.launch {
            val success = userRepository.signUp(email, name, role, schoolLevel)
            if (success) {
                _currentScreen.value = "home"
                _activeSubTab.value = "library"
                _authError.value = null
                triggerNotification("Création de compte", "Félicitations ! Vous avez rejoint Guinée Livres. +10 Points !")
            } else {
                _authError.value = "Cet email est déjà pris ou incorrect."
            }
        }
    }

    fun handleGoogleSignIn(email: String, name: String) {
        viewModelScope.launch {
            val success = userRepository.loginOrCreateGoogleUser(email, name)
            if (success) {
                _currentScreen.value = "home"
                _activeSubTab.value = "library"
                _authError.value = null
                triggerNotification("Connexion Google", "Connecté via Google de manière sécurisée !")
            }
        }
    }

    fun handlePasswordRecovery(email: String) {
        if (email.isBlank()) {
            _authError.value = "Veuillez saisir votre adresse email."
            return
        }
        _authSuccessMessage.value = "Un lien de réinitialisation sécurisé a été envoyé à $email (simulation)."
    }

    fun handleLogout() {
        userRepository.logout()
        _currentScreen.value = "auth_login"
        _readingBook.value = null
        _selectedBookDetail.value = null
    }

    fun handleUpdateProfile(name: String, schoolLevel: String) {
        viewModelScope.launch {
            val success = userRepository.updateProfile(name, schoolLevel)
            if (success) {
                _authSuccessMessage.value = "Profil mis à jour avec succès !"
            }
        }
    }

    // --- LIBRARY ACTIONS ---
    fun selectBook(book: BookEntity?) {
        _selectedBookDetail.value = book
    }

    fun toggleFavoriteBook(bookId: String) {
        val user = currentUser.value ?: return
        viewModelScope.launch {
            val added = bookRepository.toggleFavorite(user.email, bookId)
            if (added) {
                userRepository.awardPoints(5, "Fidèle Lecteur")
            }
        }
    }

    fun triggerNotification(title: String, body: String) {
        val newNotif = NotificationItem(
            id = System.currentTimeMillis().toString(),
            title = title,
            message = body,
            timestamp = System.currentTimeMillis(),
            isRead = false
        )
        _notificationsList.value = listOf(newNotif) + _notificationsList.value
    }

    fun handleDownloadBook(book: BookEntity) {
        viewModelScope.launch {
            bookRepository.simulateDownload(book.id)
            triggerNotification(
                "Téléchargement Terminé",
                "Le fichier '${book.title}' (${book.pageCount} pages) est disponible hors-ligne."
            )
            userRepository.awardPoints(15, "Soutien Guinéen")
        }
    }

    fun startReadingBook(book: BookEntity) {
        _readingBook.value = book
        _readingCurrentPage.value = 1
        _selectedBookDetail.value = null
    }

    fun nextPage() {
        val book = _readingBook.value ?: return
        if (_readingCurrentPage.value < book.pageCount) {
            _readingCurrentPage.value += 1
            checkForReadingMilestones()
        }
    }

    fun prevPage() {
        if (_readingCurrentPage.value > 1) {
            _readingCurrentPage.value -= 1
        }
    }

    fun closeReader() {
        val book = _readingBook.value
        val user = currentUser.value
        if (book != null && user != null) {
            viewModelScope.launch {
                bookRepository.updateProgress(user.email, book.id, _readingCurrentPage.value, book.pageCount)
            }
        }
        _readingBook.value = null
    }

    private fun checkForReadingMilestones() {
        val book = _readingBook.value ?: return
        val user = currentUser.value ?: return
        if (_readingCurrentPage.value == book.pageCount / 2) {
            viewModelScope.launch {
                userRepository.awardPoints(10, "Moitié de Livre")
            }
        }
        if (_readingCurrentPage.value == book.pageCount) {
            viewModelScope.launch {
                userRepository.awardPoints(30, "Livre Terminé")
                triggerNotification(
                    "Badges reçus !",
                    "Félicitations pour avoir fini de lire '${book.title}'."
                )
            }
        }
    }

    // --- TEACHER ACTIONS ---
    fun teacherUploadCourse(
        title: String,
        author: String,
        level: String,
        subject: String,
        description: String,
        pages: Int
    ): Boolean {
        val teacher = currentUser.value ?: return false
        if (teacher.role != "Enseignant") return false

        var success = false
        viewModelScope.launch {
            success = bookRepository.uploadCourse(
                title = title,
                author = author,
                level = level,
                subject = subject,
                description = description,
                pages = pages,
                teacherEmail = teacher.email
            )
            if (success) {
                userRepository.awardPoints(50, "Enseignant Productif")
                triggerNotification(
                    "Nouveau Cours En Ligne",
                    "Le cours '${title}' (${subject}) a été publié par ${teacher.name}."
                )
            }
        }
        return true
    }

    fun teacherDeleteCourse(book: BookEntity) {
        viewModelScope.launch {
            bookRepository.deleteBook(book)
            triggerNotification("Contenu retiré", "Le cours '${book.title}' a été modéré/supprimé.")
        }
    }

    // --- QUIZ ACTIONS ---
    fun selectQuizToPlay(quiz: Quiz) {
        _currentActiveQuiz.value = quiz
        _quizQuestionIndex.value = 0
        _quizSelectedAnswerIndex.value = null
        _quizCorrectAnswersCount.value = 0
        _quizFinished.value = false
    }

    fun selectQuizAnswer(index: Int) {
        _quizSelectedAnswerIndex.value = index
    }

    fun submitQuizAnswer() {
        val quiz = _currentActiveQuiz.value ?: return
        val selectedIdx = _quizSelectedAnswerIndex.value ?: return
        val currentQuestion = quiz.questions[_quizQuestionIndex.value]

        if (selectedIdx == currentQuestion.correctAnswerIndex) {
            _quizCorrectAnswersCount.value += 1
        }

        if (_quizQuestionIndex.value < quiz.questions.size - 1) {
            _quizQuestionIndex.value += 1
            _quizSelectedAnswerIndex.value = null
        } else {
            // Quiz completed!
            _quizFinished.value = true
            val user = currentUser.value
            if (user != null) {
                viewModelScope.launch {
                    val earnedPoints = _quizCorrectAnswersCount.value * 10
                    bookRepository.saveQuizResult(
                        email = user.email,
                        quizTitle = quiz.title,
                        subject = quiz.subject,
                        score = _quizCorrectAnswersCount.value,
                        total = quiz.questions.size
                    )
                    userRepository.awardPoints(earnedPoints, "Maître Écolier")
                    triggerNotification(
                        "Quiz Terminé !",
                        "Vous avez obtenu un score de ${_quizCorrectAnswersCount.value}/${quiz.questions.size} en ${quiz.subject} ! +${earnedPoints} Points."
                    )
                }
            }
        }
    }

    fun finishQuizView() {
        _currentActiveQuiz.value = null
        _quizFinished.value = false
    }

    // --- AI TUTOR ACTIONS ---
    fun sendTutorMessage(text: String, actionType: String = "") {
        if (text.isBlank() && actionType.isEmpty()) return

        val prompt = if (actionType.isNotEmpty()) {
            when (actionType) {
                "explain" -> "Expliquez s'il vous plaît de manière structurée et pédagogique le concept suivant dans le programme guinéen : '$text'. Donnez des exemples clairs."
                "summary" -> "Faites un résumé condensé et clair de la leçon suivante du programme scolaire guinéen : '$text'. Séparez par des points clés."
                "exercise" -> "Générez un exercice d'entraînement avec sa correction détaillée sur le thème suivant du programme de Guinée : '$text'."
                else -> text
            }
        } else {
            text
        }

        val userMessage = TutorMessage(sender = "User", content = if (actionType.isNotEmpty()) "$actionType: $text" else text)
        _tutorMessages.value = _tutorMessages.value + userMessage
        _tutorIsLoading.value = true

        val systemPrompt = """
            Tu es Sékou, un assistant éducatif et tuteur d'intelligence artificielle intégré dans l'application guinéenne 'Guinée Livres'. 
            Ton but est d'aider les élèves (Primaire, Collège, Lycée, Université) et les enseignants de Guinée (Conakry). 
            Réponds TOUJOURS en français, de manière bienveillante, rigoureuse et structurée. 
            Fais référence à des contextes, départements ou réalités de la Guinée quand c'est opportun. 
            Utilise le format Markdown pour structurer tes leçons ou exercices.
        """.trimIndent()

        viewModelScope.launch {
            val aiResponse = GeminiService.generateContent(prompt, systemPrompt)
            _tutorIsLoading.value = false
            _tutorMessages.value = _tutorMessages.value + TutorMessage(sender = "AI", content = aiResponse)
        }
    }

    fun clearTutorChat() {
        _tutorMessages.value = listOf(
            TutorMessage(
                sender = "AI",
                content = "Fils de la Guinée ! La discussion est réinitialisée. Quel sujet de cours de Mathématiques, d'Histoire de Guinée ou de Physique-Chimie souhaites-tu travailler ?"
            )
        )
    }

    fun markNotificationRead(id: String) {
        _notificationsList.value = _notificationsList.value.map {
            if (it.id == id) it.copy(isRead = true) else it
        }
    }
}

// Simple Factory for Constructor Injection
class MainViewModelFactory(
    private val userRepository: UserRepository,
    private val bookRepository: BookRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(MainViewModel::class.java)) {
            return MainViewModel(userRepository, bookRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

// Help Classes
data class TutorMessage(
    val sender: String, // "AI" or "User"
    val content: String,
    val time: Long = System.currentTimeMillis()
)

data class NotificationItem(
    val id: String,
    val title: String,
    val message: String,
    val timestamp: Long,
    val isRead: Boolean
)

// Standard static quizzes tailored for Guinea structure
data class QuizQuestion(
    val question: String,
    val options: List<String>,
    val correctAnswerIndex: Int,
    val explanation: String
)

data class Quiz(
    val id: String,
    val title: String,
    val subject: String,
    val level: String,
    val questions: List<QuizQuestion>
) {
    companion object {
        val defaultQuizzes = listOf(
            Quiz(
                id = "quiz_hist_guinee",
                title = "Histoire & Indépendance de la Guinée",
                subject = "Histoire",
                level = "Lycée",
                questions = listOf(
                    QuizQuestion(
                        question = "À quelle date historique la Guinée a-t-elle proclamé son indépendance de la France ?",
                        options = listOf("2 Octobre 1958", "28 Septembre 1958", "25 Novembre 1958", "3 Avril 1984"),
                        correctAnswerIndex = 0,
                        explanation = "Le 28 Septembre 1958 la Guinée vote 'NON' au référendum constitutionnel. L'indépendance officielle est officiellement proclamée le 2 Octobre 1958."
                    ),
                    QuizQuestion(
                        question = "Qui fut le premier président de la République de Guinée ?",
                        options = listOf("Lansana Conté", "Ahmed Sékou Touré", "Alpha Condé", "Diallo Telli"),
                        correctAnswerIndex = 1,
                        explanation = "Ahmed Sékou Touré a pris le rôle de premier président guinéen de 1958 jusqu'à son décès en 1984."
                    ),
                    QuizQuestion(
                        question = "Quelle haute région montagneuse de Guinée est souvent désignée comme le symbole du 'Château d'eau de l'Afrique de l'Ouest' ?",
                        options = listOf("Le Massif Kakoulima", "La plaine de la Basse-Guinée", "Le Massif du Fouta-Djallon", "Les monts Nimba"),
                        correctAnswerIndex = 2,
                        explanation = "Le Fouta Djallon abrite les sources de fleuves transnationaux clés comme le Sénégal, la Gambie et le Niger."
                    )
                )
            ),
            Quiz(
                id = "quiz_math_college",
                title = "Équations & Fonctions Affines",
                subject = "Mathématiques",
                level = "Collège",
                questions = listOf(
                    QuizQuestion(
                        question = "Résoudre l'équation suivante : 3x - 12 = 0",
                        options = listOf("x = 3", "x = -4", "x = 4", "x = 12"),
                        correctAnswerIndex = 2,
                        explanation = "3x = 12 donc x = 12 / 3 = 4."
                    ),
                    QuizQuestion(
                        question = "Quelle forme caractérise l'expression d'une fonction affine ?",
                        options = listOf("f(x) = ax² + b", "f(x) = ax + b", "f(x) = a/x", "f(x) = a^x"),
                        correctAnswerIndex = 1,
                        explanation = "Une fonction affine s'écrit sous la forme algébrique f(x) = ax + b, où a est le coefficient directeur et b l'ordonnée à l'origine."
                    )
                )
            ),
            Quiz(
                id = "quiz_svt_lycee",
                title = "Biologie : Division Cellulaire & Mitose",
                subject = "Biologie",
                level = "Lycée",
                questions = listOf(
                    QuizQuestion(
                        question = "Quelle est l'étape de la division cellulaire durant laquelle les chromosomes s'alignent sur la plaque équatoriale ?",
                        options = listOf("La Prophase", "La Métaphase", "L'Anaphase", "La Télophase"),
                        correctAnswerIndex = 1,
                        explanation = "Lors de la métaphase, le fuseau mitotique place les chromosomes condensés sur le plan équatorial cellulaire."
                    ),
                    QuizQuestion(
                        question = "Combien de cellules filles diploïdes obtient-on à la fin d'une mitose à partir d'une cellule mère ?",
                        options = listOf("Une seule cellule", "Deux cellules filles identiques", "Quatre cellules filles différentes", "Trois cellules filles"),
                        correctAnswerIndex = 1,
                        explanation = "La mitose produit exactement deux cellules filles cliniquement diploïdes et génétiquement identiques à l'unique cellule mère."
                    )
                )
            )
        )
    }
}
