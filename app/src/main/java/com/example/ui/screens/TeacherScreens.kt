package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.MainViewModel

@Composable
fun TeacherSpaceScreen(viewModel: MainViewModel) {
    val currentUser by viewModel.currentUser.collectAsState()
    val books by viewModel.booksList.collectAsState()

    // Filter books uploaded by this teacher
    val teacherBooks = books.filter { it.userUploadedByEmail == currentUser?.email }

    var title by remember { mutableStateOf("") }
    var level by remember { mutableStateOf("Lycée") }
    var subject by remember { mutableStateOf("Mathématiques") }
    var description by remember { mutableStateOf("") }
    var pagesText by remember { mutableStateOf("20") }

    var uploadSuccess by remember { mutableStateOf(false) }
    var uploadError by remember { mutableStateOf("") }

    val levels = listOf("Primaire", "Collège", "Lycée", "Université")
    val subjects = listOf(
        "Mathématiques", "Physique", "Chimie", "Biologie",
        "Français", "Anglais", "Histoire", "Géographie", "Philosophie", "Informatique"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp)
            .verticalScroll(rememberScrollState())
    ) {
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 12.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.SupervisorAccount,
                        contentDescription = "Teacher logo",
                        tint = MaterialTheme.colorScheme.onSecondaryContainer,
                        modifier = Modifier.size(28.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Espace Enseignant Guinéen",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSecondaryContainer
                    )
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Publiez vos fiches de cours de vacances, exercices complémentaires ou sujets d'examen corrigés en quelques secondes.",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSecondaryContainer.copy(alpha = 0.8f)
                )
            }
        }

        if (currentUser?.role != "Enseignant" && currentUser?.role != "Administrateur") {
            // Student warning (if accessed accidentally)
            Card(
                modifier = Modifier.fillMaxWidth().padding(top = 16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)
            ) {
                Column(modifier = Modifier.padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Icons.Default.Lock, "Lock", tint = MaterialTheme.colorScheme.onErrorContainer)
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Accès Réservé aux Enseignants",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = MaterialTheme.colorScheme.onErrorContainer
                    )
                    Text(
                        text = "Seuls les membres du corps inspecteur ou les enseignants d'écoles guinéennes agréées sont autorisés à publier des cours officiels réglementaires sur Guinée Livres.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onErrorContainer.copy(alpha = 0.8f),
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(top = 4.dp)
                    )
                }
            }
        } else {
            // Upload course panel
            Text(
                text = "Publier un Document Pédagogique",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(vertical = 8.dp)
            )

            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                elevation = CardDefaults.cardElevation(2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    if (uploadSuccess) {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = Color(0xFFE8F5E9)),
                            modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)
                        ) {
                            Text(
                                text = "Cours sauvegardé avec succès ! +50 points XP décernés à votre compte.",
                                color = Color(0xFF2E7D32),
                                fontSize = 13.sp,
                                modifier = Modifier.padding(12.dp)
                            )
                        }
                    }

                    if (uploadError.isNotEmpty()) {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                            modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)
                        ) {
                            Text(
                                text = uploadError,
                                color = MaterialTheme.colorScheme.onErrorContainer,
                                fontSize = 13.sp,
                                modifier = Modifier.padding(12.dp)
                            )
                        }
                    }

                    OutlinedTextField(
                        value = title,
                        onValueChange = { title = it; uploadSuccess = false; uploadError = "" },
                        label = { Text("Titre de la leçon / cours") },
                        placeholder = { Text("ex: Algèbre de Boole : Simplifications") },
                        modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp).testTag("course_title_input"),
                        shape = RoundedCornerShape(12.dp),
                        singleLine = true
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = pagesText,
                            onValueChange = { pagesText = it },
                            label = { Text("Nombre de pages") },
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true
                        )

                        // Subject Selection Box style - basic
                        Column(modifier = Modifier.weight(1.5f)) {
                            Text("Discipline :", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Box(modifier = Modifier.fillMaxWidth()) {
                                // simple row-wrap choice
                                ScrollableSubChipsSelector(
                                    items = subjects,
                                    selectedItem = subject,
                                    onSelected = { subject = it }
                                )
                            }
                        }
                    }

                    Text("Niveau Scolaire de Ciblage :", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(bottom = 4.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        levels.forEach { lvl ->
                            FilterChip(
                                selected = level == lvl,
                                onClick = { level = lvl },
                                label = { Text(lvl, fontSize = 11.sp) },
                                modifier = Modifier.weight(1.5f)
                            )
                        }
                    }

                    OutlinedTextField(
                        value = description,
                        onValueChange = { description = it },
                        label = { Text("Résumé / Remarques didactiques") },
                        placeholder = { Text("Décrivez le contenu pédagogique et les objectifs du cours en quelques phrases.") },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(110.dp)
                            .padding(bottom = 16.dp),
                        shape = RoundedCornerShape(12.dp),
                        maxLines = 4
                    )

                    Button(
                        onClick = {
                            val pCount = pagesText.toIntOrNull()
                            if (title.isBlank() || description.isBlank() || pCount == null || pCount <= 0) {
                                uploadError = "Veuillez remplir correctement tous les champs."
                                return@Button
                            }
                            val done = viewModel.teacherUploadCourse(
                                title = title,
                                author = currentUser?.name ?: "Enseignant",
                                level = level,
                                subject = subject,
                                description = description,
                                pages = pCount
                            )
                            if (done) {
                                uploadSuccess = true
                                uploadError = ""
                                // reset fields
                                title = ""
                                description = ""
                                pagesText = "20"
                            } else {
                                uploadError = "Erreur fatale de base de données."
                            }
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("publish_course_button"),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.Publish, "Publish")
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Publier l'ouvrage", fontWeight = FontWeight.Bold)
                    }
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // Teacher's current publications
            Text(
                text = "Mes Publications Récentes (${teacherBooks.size})",
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(bottom = 8.dp)
            )

            if (teacherBooks.isEmpty()) {
                Card(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 100.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
                ) {
                    Text(
                        text = "Aucun cours ou examen publié par vous pour l'instant.",
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(16.dp),
                        textAlign = TextAlign.Center
                    )
                }
            } else {
                Column(modifier = Modifier.padding(bottom = 100.dp)) {
                    teacherBooks.forEach { book ->
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            elevation = CardDefaults.cardElevation(2.dp)
                        ) {
                            Row(
                                modifier = Modifier.padding(16.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(text = book.title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                    Text(
                                        text = "${book.subject} • ${book.educationalLevel} • ${book.pageCount} pages",
                                        fontSize = 12.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                IconButton(onClick = { viewModel.teacherDeleteCourse(book) }) {
                                    Icon(Icons.Default.Delete, "Supprimer", tint = Color(0xFFC02A34))
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ScrollableSubChipsSelector(
    items: List<String>,
    selectedItem: String,
    onSelected: (String) -> Unit
) {
    // simple list choice row
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(8.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
            .padding(4.dp)
    ) {
        var expanded by remember { mutableStateOf(false) }
        Text(
            text = selectedItem,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier
                .fillMaxWidth()
                .clickable { expanded = !expanded }
                .padding(8.dp),
            textAlign = TextAlign.Center
        )
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            items.forEach { item ->
                DropdownMenuItem(
                    text = { Text(item) },
                    onClick = { onSelected(item); expanded = false }
                )
            }
        }
    }
}
