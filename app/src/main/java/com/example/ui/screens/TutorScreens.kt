package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.MainViewModel
import com.example.ui.TutorMessage
import kotlinx.coroutines.launch

@Composable
fun TutorScreen(viewModel: MainViewModel) {
    val messages by viewModel.tutorMessages.collectAsState()
    val isLoading by viewModel.tutorIsLoading.collectAsState()

    var inputFieldText by remember { mutableStateOf("") }

    val listState = rememberLazyListState()
    val coroutineScope = rememberCoroutineScope()

    // Interactive Pre-defined Prompts
    val promptsCategory = listOf(
        Pair("Expliquer", "explain"),
        Pair("Résumer", "summary"),
        Pair("Créer un Exercice", "exercise"),
        Pair("Conseils BAC", "BAC")
    )

    // Auto scroll bottom when messages update
    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) {
            coroutineScope.launch {
                listState.animateScrollToItem(messages.size - 1)
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp)
            .testTag("ai_tutor_screen")
    ) {
        // Header info bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.primary),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.Psychology,
                        contentDescription = "Tutor Icon",
                        tint = Color.White
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                    Text(
                        text = "Sékou : Tuteur IA",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "Programme de l'Éducation Nationale",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            IconButton(onClick = { viewModel.clearTutorChat() }) {
                Icon(
                    imageVector = Icons.Default.DeleteSweep,
                    contentDescription = "Effacer discussion",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        // Suggestions row
        LazyRow(
            modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(promptsCategory) { pair ->
                SuggestionChip(
                    onClick = {
                        val placeholder = when (pair.second) {
                            "explain" -> "le théorème de Thalès"
                            "summary" -> "l'indépendance de la Guinée en 1958"
                            "exercise" -> "les probabilités discrètes Terminale"
                            else -> "conseils pour l'examen du BEPC"
                        }
                        inputFieldText = placeholder
                        // Pre-filled alert
                    },
                    label = { Text(pair.first, fontSize = 11.sp) },
                    icon = {
                        Icon(
                            imageVector = when(pair.second) {
                                "explain" -> Icons.Default.HelpOutline
                                "summary" -> Icons.Default.Subject
                                "exercise" -> Icons.Default.BorderColor
                                else -> Icons.Default.StarBorder
                            },
                            contentDescription = null,
                            modifier = Modifier.size(14.dp)
                        )
                    }
                )
            }
        }

        // Chat Conversation box
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.2f)),
            shape = RoundedCornerShape(16.dp)
        ) {
            Box(modifier = Modifier.fillMaxSize()) {
                LazyColumn(
                    state = listState,
                    modifier = Modifier.fillMaxSize().padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    contentPadding = PaddingValues(bottom = 60.dp)
                ) {
                    items(messages) { msg ->
                        ChatBubbleItem(message = msg)
                    }

                    if (isLoading) {
                        item {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(8.dp),
                                horizontalArrangement = Arrangement.Start
                            ) {
                                Card(
                                    shape = RoundedCornerShape(16.dp),
                                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                                ) {
                                    Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                                        CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                                        Spacer(modifier = Modifier.width(8.dp))
                                        Text("Sékou prépare sa réponse pédagogique...", fontSize = 12.sp, color = Color.Gray)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Chat Input row
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 12.dp)
                .navigationBarsPadding(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            var actionSelected by remember { mutableStateOf("Tuteur Plan") } // Plan options

            Box {
                Button(
                    onClick = { actionSelected = if (actionSelected == "Tuteur Plan") "explain" else if (actionSelected == "explain") "summary" else "Tuteur Plan" },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.secondary),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp)
                ) {
                    Icon(
                        imageVector = when(actionSelected) {
                            "explain" -> Icons.Default.Quiz
                            "summary" -> Icons.Default.Subject
                            else -> Icons.Default.Tune
                        },
                        contentDescription = "Mode"
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = when(actionSelected) {
                            "explain" -> "Mod: Expliquer"
                            "summary" -> "Mod: Résumer"
                            else -> "Mode Libre"
                        },
                        fontSize = 10.sp
                    )
                }
            }

            OutlinedTextField(
                value = inputFieldText,
                onValueChange = { inputFieldText = it },
                placeholder = { Text("Posez votre question révisée...", fontSize = 14.sp) },
                modifier = Modifier
                    .weight(1f)
                    .testTag("ai_tutor_text_input"),
                shape = RoundedCornerShape(16.dp),
                maxLines = 3,
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = MaterialTheme.colorScheme.primary,
                    unfocusedContainerColor = MaterialTheme.colorScheme.surface
                )
            )

            FloatingActionButton(
                onClick = {
                    if (inputFieldText.isNotBlank()) {
                        val currentText = inputFieldText
                        val isAction = if (actionSelected == "Tuteur Plan") "" else actionSelected
                        viewModel.sendTutorMessage(currentText, isAction)
                        inputFieldText = ""
                    }
                },
                modifier = Modifier
                    .size(50.dp)
                    .testTag("ai_tutor_send_button"),
                shape = CircleShape,
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = Color.White
            ) {
                Icon(
                    imageVector = Icons.Default.Send,
                    contentDescription = "Envoyer"
                )
            }
        }
    }
}

@Composable
fun ChatBubbleItem(message: TutorMessage) {
    val isAI = message.sender == "AI"
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = if (isAI) Arrangement.Start else Arrangement.End
    ) {
        Card(
            modifier = Modifier.widthIn(max = 280.dp),
            shape = RoundedCornerShape(
                topStart = 16.dp,
                topEnd = 16.dp,
                bottomStart = if (isAI) 4.dp else 16.dp,
                bottomEnd = if (isAI) 16.dp else 4.dp
            ),
            colors = CardDefaults.cardColors(
                containerColor = if (isAI) MaterialTheme.colorScheme.surface else MaterialTheme.colorScheme.primary
            ),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
        ) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text(
                    text = if (isAI) "SÉKOU" else "VOUS",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = if (isAI) MaterialTheme.colorScheme.primary else Color.White.copy(alpha = 0.7f),
                    modifier = Modifier.padding(bottom = 4.dp)
                )
                Text(
                    text = message.content,
                    fontSize = 14.sp,
                    lineHeight = 20.sp,
                    color = if (isAI) MaterialTheme.colorScheme.onSurface else Color.White
                )
            }
        }
    }
}
