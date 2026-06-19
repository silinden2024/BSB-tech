package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.QuizResultEntity
import com.example.ui.MainViewModel
import com.example.ui.Quiz

@Composable
fun StudentSpaceScreen(viewModel: MainViewModel) {
    val currentUser by viewModel.currentUser.collectAsState()
    val readingProgress by viewModel.readingProgressList.collectAsState()
    val quizResults by viewModel.quizResultsList.collectAsState()
    val activeQuiz by viewModel.currentActiveQuiz.collectAsState()

    val booksList by viewModel.booksList.collectAsState()

    if (activeQuiz != null) {
        QuizPlayScreen(viewModel = viewModel, quiz = activeQuiz!!)
    } else {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp)
                .verticalScroll(rememberScrollState())
        ) {
            // Gamified Profile Info Card
            StudentProfileHeader(currentUser = currentUser)

            Spacer(modifier = Modifier.height(16.dp))

            // Interactive Quizzes Section
            Text(
                text = "Évaluations & Quiz du Programme",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.padding(vertical = 4.dp)
            )
            Text(
                text = "Mettez vos connaissances à l'épreuve et gagnez des points XP.",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(bottom = 12.dp)
            )

            Quiz.defaultQuizzes.forEach { quiz ->
                QuizCardItem(quiz = quiz) {
                    viewModel.selectQuizToPlay(quiz)
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Badges & Achievements
            Text(
                text = "Mes Badges Débloqués",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.padding(bottom = 12.dp)
            )
            BadgesPanel(currentUser?.badgesJoined ?: "")

            Spacer(modifier = Modifier.height(20.dp))

            // Reading Progress tracking list
            Text(
                text = "Mes Lectures en Cours",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.padding(bottom = 8.dp)
            )

            if (readingProgress.isEmpty()) {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
                ) {
                    Text(
                        text = "Vous n'avez pas encore commencé de lecture. Ouvrez un manuel dans la bibliothèque et cliquez sur 'Lire en ligne' !",
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(16.dp),
                        textAlign = TextAlign.Center
                    )
                }
            } else {
                readingProgress.forEach { progress ->
                    val book = booksList.find { it.id == progress.bookId }
                    if (book != null) {
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(text = book.title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text(text = "Matière : ${book.subject}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Spacer(modifier = Modifier.height(6.dp))
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(text = "Progression : ${progress.readPages}/${progress.totalPages} pages", fontSize = 12.sp)
                                    Text(
                                        text = "${((progress.readPages.toFloat() / progress.totalPages.toFloat()) * 100).toInt()}%",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 12.sp,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                }
                                LinearProgressIndicator(
                                    progress = progress.readPages.toFloat() / progress.totalPages.toFloat(),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(top = 4.dp)
                                        .height(6.dp)
                                        .clip(CircleShape)
                                )
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Historical Quiz logs
            Text(
                text = "Historique des Quiz (${quizResults.size})",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.padding(bottom = 8.dp)
            )

            if (quizResults.isEmpty()) {
                Card(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 100.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
                ) {
                    Text(
                        text = "Aucun quiz complété pour le moment. Répondez aux quiz ci-dessus pour vous tester !",
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(16.dp),
                        textAlign = TextAlign.Center
                    )
                }
            } else {
                Column(modifier = Modifier.padding(bottom = 100.dp)) {
                    quizResults.forEach { result ->
                        QuizResultItem(result = result)
                    }
                }
            }
        }
    }
}

@Composable
fun StudentProfileHeader(currentUser: com.example.data.model.UserEntity?) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(2.dp)
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(60.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primaryContainer),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.School,
                    contentDescription = "Avatar Student",
                    tint = MaterialTheme.colorScheme.onPrimaryContainer,
                    modifier = Modifier.size(36.dp)
                )
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = currentUser?.name ?: "Élève Guinéen",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = "${currentUser?.role} • ${currentUser?.schoolLevel}",
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            // XP Score Pill
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFFFFF8E1))
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                contentAlignment = Alignment.Center
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.WorkspacePremium,
                        contentDescription = "Points",
                        tint = Color(0xFFDCA10D),
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = "${currentUser?.score ?: 0} XP",
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFFB57C00),
                        fontSize = 14.sp
                    )
                }
            }
        }
    }
}

@Composable
fun QuizCardItem(quiz: Quiz, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
            .clickable(onClick = onClick)
            .testTag("quiz_item_${quiz.id}"),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(2.dp)
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(45.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(getSubjectColor(quiz.subject).copy(alpha = 0.15f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = getBookSubjectIcon(quiz.subject),
                    contentDescription = null,
                    tint = getSubjectColor(quiz.subject),
                    modifier = Modifier.size(24.dp)
                )
            }

            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(text = quiz.title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                Text(
                    text = "${quiz.subject} • ${quiz.level} • ${quiz.questions.size} Questions",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            IconButton(onClick = onClick) {
                Icon(
                    imageVector = Icons.Default.PlayArrow,
                    contentDescription = "Play Quiz",
                    tint = MaterialTheme.colorScheme.primary
                )
            }
        }
    }
}

@Composable
fun BadgesPanel(badgesJoined: String) {
    val badges = badgesJoined.split(", ")

    // Responsive Row/Flow Grid Simulation
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        badges.forEach { badge ->
            val icon = getBadgeIcon(badge)
            val color = getBadgeColor(badge)

            Card(
                modifier = Modifier.weight(1f),
                colors = CardDefaults.cardColors(containerColor = color.copy(alpha = 0.12f)),
                shape = RoundedCornerShape(10.dp)
            ) {
                Column(
                    modifier = Modifier.padding(10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(color),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(icon, contentDescription = badge, tint = Color.White, modifier = Modifier.size(20.dp))
                    }
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = badge,
                        fontWeight = FontWeight.Bold,
                        fontSize = 11.sp,
                        textAlign = TextAlign.Center,
                        maxLines = 1,
                        color = Color.Black
                    )
                }
            }
        }
    }
}

@Composable
fun QuizResultItem(result: QuizResultEntity) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f))
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column {
                Text(text = result.quizTitle, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Text(text = "Discipline : ${result.subject}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Box(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(if (result.score == result.totalQuestions) Color(0xFFE8F5E9) else MaterialTheme.colorScheme.surfaceVariant)
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Text(
                    text = "${result.score}/${result.totalQuestions}",
                    fontWeight = FontWeight.Bold,
                    color = if (result.score == result.totalQuestions) Color(0xFF2E7D32) else MaterialTheme.colorScheme.onSurface,
                    fontSize = 12.sp
                )
            }
        }
    }
}

@Composable
fun QuizPlayScreen(viewModel: MainViewModel, quiz: Quiz) {
    val currentQuestionIdx by viewModel.quizQuestionIndex.collectAsState()
    val selectedAnswerIdx by viewModel.quizSelectedAnswerIndex.collectAsState()
    val correctAnswers by viewModel.quizCorrectAnswersCount.collectAsState()
    val finished by viewModel.quizFinished.collectAsState()

    val currentQuestion = quiz.questions.getOrNull(currentQuestionIdx)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp)
            .testTag("quiz_gameplay_screen")
    ) {
        if (finished || currentQuestion == null) {
            // Quiz Success Screens
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Celebration,
                    contentDescription = "Success",
                    tint = Color(0xFFDCA10D),
                    modifier = Modifier.size(72.dp)
                )
                Spacer(modifier = Modifier.height(16.dp))
                Text(
                    text = "Félicitations !",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Vous avez complété l'évaluation avec succès.",
                    fontSize = 14.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(24.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(text = "Votre Score Final", fontSize = 14.sp, color = MaterialTheme.colorScheme.onPrimaryContainer)
                        Text(
                            text = "$correctAnswers / ${quiz.questions.size}",
                            fontSize = 32.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = if (correctAnswers == quiz.questions.size) "Performance Parfaite ! Félicitations !" else "Excellent travail, continuez à réviser !",
                            fontSize = 12.sp,
                            textAlign = TextAlign.Center
                        )
                    }
                }

                Button(
                    onClick = { viewModel.finishQuizView() },
                    modifier = Modifier
                        .fillMaxWidth(0.7f)
                        .height(48.dp)
                        .testTag("close_quiz_button")
                ) {
                    Text("Fermer le quiz")
                }
            }
        } else {
            // Quiz ongoing panel
            Column(modifier = Modifier.fillMaxSize()) {
                // Progress Bar
                Row(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = { viewModel.finishQuizView() }) {
                        Icon(Icons.Default.ArrowBack, "Retour")
                    }
                    Text(
                        text = "Question ${currentQuestionIdx + 1} de ${quiz.questions.size}",
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp
                    )
                    Box(modifier = Modifier.size(48.dp))
                }

                LinearProgressIndicator(
                    progress = (currentQuestionIdx.toFloat()) / quiz.questions.size.toFloat(),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 24.dp)
                        .height(8.dp)
                        .clip(CircleShape)
                )

                // Question Box
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(2.dp)
                ) {
                    Text(
                        text = currentQuestion.question,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        lineHeight = 22.sp,
                        modifier = Modifier.padding(20.dp),
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Options list
                currentQuestion.options.forEachIndexed { index, optionText ->
                    val isSelected = selectedAnswerIdx == index
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 4.dp)
                            .clickable { viewModel.selectQuizAnswer(index) },
                        colors = CardDefaults.cardColors(
                            containerColor = if (isSelected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface
                        ),
                        border = if (isSelected) androidx.compose.foundation.BorderStroke(2.dp, MaterialTheme.colorScheme.primary) else null
                    ) {
                        Row(
                            modifier = Modifier.padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            RadioButton(
                                selected = isSelected,
                                onClick = { viewModel.selectQuizAnswer(index) }
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = optionText,
                                fontSize = 14.sp,
                                color = if (isSelected) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.weight(1f))

                Button(
                    onClick = { viewModel.submitQuizAnswer() },
                    enabled = selectedAnswerIdx != null,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp)
                        .testTag("submit_answer_button")
                ) {
                    Text("Valider la réponse", fontSize = 15.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

// Helpers for visual Badge icons
fun getBadgeIcon(badge: String): androidx.compose.ui.graphics.vector.ImageVector {
    return when (badge) {
        "Premier Pas" -> Icons.Default.DirectionsWalk
        "Savant" -> Icons.Default.School
        "Expert" -> Icons.Default.WorkspacePremium
        "Maître Écolier" -> Icons.Default.MenuBook
        "Enseignant Productif" -> Icons.Default.SupervisorAccount
        "Google Connect" -> Icons.Default.AccountCircle
        "Pionnier" -> Icons.Default.Explore
        else -> Icons.Default.Star
    }
}

fun getBadgeColor(badge: String): Color {
    return when (badge) {
        "Premier Pas" -> Color(0xFF0E7A44) // Green
        "Savant" -> Color(0xFFDCA10D) // Gold Yellow
        "Expert" -> Color(0xFFC02A34) // Red
        "Maître Écolier" -> Color(0xFF039BE5) // Blue
        "Enseignant Productif" -> Color(0xFF8E24AA) // Purple
        else -> Color(0xFF546E7A)
    }
}
