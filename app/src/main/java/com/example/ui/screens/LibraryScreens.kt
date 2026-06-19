package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.BookEntity
import com.example.ui.MainViewModel

@Composable
fun LibraryScreen(viewModel: MainViewModel) {
    val books by viewModel.booksList.collectAsState()
    val searchQuery by viewModel.searchQuery.collectAsState()
    val selectedLevel by viewModel.selectedFilterLevel.collectAsState()
    val selectedSubject by viewModel.selectedFilterSubject.collectAsState()
    val selectedBookDetail by viewModel.selectedBookDetail.collectAsState()
    val readingBook by viewModel.readingBook.collectAsState()

    val levels = listOf("Tous", "Primaire", "Collège", "Lycée", "Université")
    val subjects = listOf(
        "Tous", "Mathématiques", "Physique", "Chimie", "Biologie",
        "Français", "Anglais", "Histoire", "Géographie", "Philosophie", "Informatique"
    )

    if (readingBook != null) {
        BookReaderSimulator(viewModel = viewModel, book = readingBook!!)
    } else {
        Box(modifier = Modifier.fillMaxSize()) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp)
            ) {
                // Header Banner
                LibraryHeaderSection()

                // Search Row
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { viewModel.setSearchQuery(it) },
                    placeholder = { Text("Rechercher un livre, un auteur...", fontSize = 14.sp) },
                    leadingIcon = { Icon(Icons.Default.Search, "Rechercher") },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(onClick = { viewModel.setSearchQuery("") }) {
                                Icon(Icons.Default.Clear, "Effacer")
                            }
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 8.dp)
                        .testTag("book_search_bar"),
                    shape = RoundedCornerShape(12.dp),
                    singleLine = true,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = MaterialTheme.colorScheme.primary,
                        unfocusedContainerColor = MaterialTheme.colorScheme.surface
                    )
                )

                // Educational Levels Horizontal List
                Text(
                    text = "Niveaux d'Enseignement",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(vertical = 4.dp),
                    color = MaterialTheme.colorScheme.onSurface
                )
                LazyRow(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(levels) { lvl ->
                        FilterChip(
                            selected = selectedLevel == lvl,
                            onClick = { viewModel.setFilterLevel(lvl) },
                            label = { Text(lvl) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = MaterialTheme.colorScheme.primary,
                                selectedLabelColor = MaterialTheme.colorScheme.onPrimary
                            )
                        )
                    }
                }

                // Subjects Horizontal List
                Text(
                    text = "Matières / Disciplines",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(vertical = 4.dp),
                    color = MaterialTheme.colorScheme.onSurface
                )
                LazyRow(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(subjects) { subj ->
                        FilterChip(
                            selected = selectedSubject == subj,
                            onClick = { viewModel.setFilterSubject(subj) },
                            label = { Text(subj) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = MaterialTheme.colorScheme.secondary,
                                selectedLabelColor = MaterialTheme.colorScheme.onSecondary
                            )
                        )
                    }
                }

                // Books Grid / List View
                Text(
                    text = "Livres & Ouvrages Disponibles (${books.size})",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(bottom = 8.dp)
                )

                if (books.isEmpty()) {
                    EmptyLibraryState()
                } else {
                    LazyVerticalGrid(
                        columns = GridCells.Adaptive(minSize = 150.dp),
                        modifier = Modifier.fillMaxSize().weight(1f),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalArrangement = Arrangement.spacedBy(16.dp),
                        contentPadding = PaddingValues(bottom = 80.dp)
                    ) {
                        items(books) { book ->
                            BookCardComponent(book = book) {
                                viewModel.selectBook(book)
                            }
                        }
                    }
                }
            }

            // Book Details Overlay Modal
            if (selectedBookDetail != null) {
                BookDetailOverlay(
                    book = selectedBookDetail!!,
                    viewModel = viewModel,
                    onDismiss = { viewModel.selectBook(null) }
                )
            }
        }
    }
}

@Composable
fun LibraryHeaderSection() {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.primaryContainer
        )
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Bibliothèque Nationale",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onPrimaryContainer
                )
                Text(
                    text = "Accédez aux manuels officiels conformes aux directives de l'éducation nationale guinéenne.",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.8f)
                )
            }
            Box(
                modifier = Modifier
                    .size(50.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primary),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.MenuBook,
                    contentDescription = "Book Banner",
                    tint = MaterialTheme.colorScheme.onPrimary,
                    modifier = Modifier.size(28.dp)
                )
            }
        }
    }
}

@Composable
fun BookCardComponent(book: BookEntity, onClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("book_item_${book.id}"),
        shape = RoundedCornerShape(12.dp),
        elevation = CardDefaults.cardElevation(2.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column {
            // Elegant cover placeholder with matching subject brand color
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(130.dp)
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                getSubjectColor(book.subject),
                                getSubjectColor(book.subject).copy(alpha = 0.6f)
                            )
                        )
                    )
                    .padding(8.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = getBookSubjectIcon(book.subject),
                        contentDescription = "Subject Icon",
                        tint = Color.White,
                        modifier = Modifier.size(36.dp)
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = book.subject.uppercase(),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White.copy(alpha = 0.9f)
                    )
                    Text(
                        text = book.educationalLevel,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color.White.copy(alpha = 0.8f),
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.25f))
                            .padding(horizontal = 6.dp, vertical = 1.dp)
                    )
                }
            }

            Column(modifier = Modifier.padding(8.dp)) {
                Text(
                    text = book.title,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = book.author,
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )

                Spacer(modifier = Modifier.height(4.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Star,
                            contentDescription = "Note",
                            tint = Color(0xFFDCA10D),
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = " ${book.rating}",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Download,
                            contentDescription = "Téléchargements",
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = " ${book.downloadCount}",
                            fontSize = 10.sp
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun BookDetailOverlay(
    book: BookEntity,
    viewModel: MainViewModel,
    onDismiss: () -> Unit
) {
    val currentUser by viewModel.currentUser.collectAsState()
    val favorites by viewModel.favoritesList.collectAsState()
    val isFavorite = favorites.any { it.bookId == book.id }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.6f))
            .clickable(onClick = onDismiss),
        contentAlignment = Alignment.BottomCenter
    ) {
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.75f)
                .clickable(enabled = false, onClick = {}) // prevent click propagation
                .testTag("book_detail_bottom_sheet"),
            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(24.dp)
                    .verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Drag handle bar
                Box(
                    modifier = Modifier
                        .size(40.dp, 4.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.3f))
                        .padding(bottom = 16.dp)
                )

                Spacer(modifier = Modifier.height(16.dp))

                // Large Decorative Book Card
                Box(
                    modifier = Modifier
                        .size(100.dp, 140.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(getSubjectColor(book.subject)),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            imageVector = getBookSubjectIcon(book.subject),
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(44.dp)
                        )
                        Text(
                            text = book.subject,
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 11.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                Text(
                    text = book.title,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = "Par ${book.author}",
                    fontSize = 14.sp,
                    fontStyle = FontStyle.Italic,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(top = 4.dp)
                )

                Spacer(modifier = Modifier.height(12.dp))

                // Stats Section
                Row(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(text = "Niveau", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(text = book.educationalLevel, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(text = "Pages", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(text = "${book.pageCount} p.", fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(text = "Note", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Star, "Rating", tint = Color(0xFFDCA10D), modifier = Modifier.size(16.dp))
                            Text(text = "${book.rating}", fontSize = 14.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                Divider(modifier = Modifier.padding(vertical = 12.dp))

                // Description
                Text(
                    text = "Description de l'Ouvrage",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.align(Alignment.Start).padding(bottom = 4.dp),
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = book.description,
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.align(Alignment.Start).padding(bottom = 24.dp),
                    lineHeight = 18.sp
                )

                // Interactive Buttons
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Bookmark Favorite Button
                    OutlinedIconButton(
                        onClick = { viewModel.toggleFavoriteBook(book.id) },
                        modifier = Modifier.size(50.dp)
                    ) {
                        Icon(
                            imageVector = if (isFavorite) Icons.Default.Bookmark else Icons.Outlined.BookmarkBorder,
                            contentDescription = "Favori",
                            tint = if (isFavorite) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    // Download Offline Button
                    Button(
                        onClick = { viewModel.handleDownloadBook(book) },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.secondary),
                        modifier = Modifier.weight(1f).height(50.dp)
                    ) {
                        Icon(Icons.Default.Download, contentDescription = "Télécharger")
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Télécharger PDF", fontWeight = FontWeight.SemiBold)
                    }

                    // Fullscreen Reading Simulator
                    Button(
                        onClick = { viewModel.startReadingBook(book) },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                        modifier = Modifier.weight(1.2f).height(50.dp).testTag("read_online_button")
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = "Lire")
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Lire en Ligne", fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
    }
}

@Composable
fun BookReaderSimulator(viewModel: MainViewModel, book: BookEntity) {
    val currentPage by viewModel.readingCurrentPage.collectAsState()
    val scrollState = rememberScrollState()

    // Highly premium and functional fullscreen reading context
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFFBF1C7)) // Vintage book paper tone
            .padding(16.dp)
            .testTag("book_reader_screen")
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Header reader bar
            Row(
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = { viewModel.closeReader() }) {
                    Icon(Icons.Default.Close, "Quitter", tint = Color.Black)
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = book.title,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        color = Color.Black,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.widthIn(max = 200.dp)
                    )
                    Text(
                        text = book.subject,
                        fontSize = 11.sp,
                        color = Color.Black.copy(alpha = 0.6f)
                    )
                }
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(Color.Black.copy(alpha = 0.08f))
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = "$currentPage / ${book.pageCount}",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.Black
                    )
                }
            }

            // Simulated Page Text Area
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFFFCFDF9)), // slightly offwhite
                elevation = CardDefaults.cardElevation(2.dp)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(20.dp)
                        .verticalScroll(scrollState),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "CHAPITRE ${((currentPage - 1) / 5) + 1}",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.Gray,
                        modifier = Modifier.padding(bottom = 8.dp)
                    )
                    Text(
                        text = getSimulatedBookPageTitle(book, currentPage),
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.Black,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(bottom = 16.dp)
                    )

                    Text(
                        text = getSimulatedBookPageText(book, currentPage),
                        fontSize = 14.sp,
                        color = Color(0xFF1C1C1C),
                        textAlign = TextAlign.Justify,
                        lineHeight = 22.sp,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Page Turn controls
            Row(
                modifier = Modifier.fillMaxWidth().padding(bottom = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Button(
                    onClick = { viewModel.prevPage() },
                    enabled = currentPage > 1,
                    colors = ButtonDefaults.buttonColors(containerColor = Color.Black.copy(alpha = 0.7f), disabledContainerColor = Color.LightGray.copy(alpha = 0.3f))
                ) {
                    Icon(Icons.Default.ArrowBack, "Précédent", tint = Color.White)
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Précédent", color = Color.White)
                }

                Text(
                    text = "${((currentPage.toFloat() / book.pageCount.toFloat()) * 100).toInt()}% Lu",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.Black
                )

                Button(
                    onClick = { viewModel.nextPage() },
                    enabled = currentPage < book.pageCount,
                    colors = ButtonDefaults.buttonColors(containerColor = Color.Black.copy(alpha = 0.7f), disabledContainerColor = Color.LightGray.copy(alpha = 0.3f))
                ) {
                    Text("Suivant", color = Color.White)
                    Spacer(modifier = Modifier.width(4.dp))
                    Icon(Icons.Default.ArrowForward, "Suivant", tint = Color.White)
                }
            }
        }
    }
}

@Composable
fun EmptyLibraryState() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Icon(
            imageVector = Icons.Default.SearchOff,
            contentDescription = "Aucun livre trouvé",
            modifier = Modifier.size(64.dp),
            tint = Color.LightGray
        )
        Spacer(modifier = Modifier.height(12.dp))
        Text(
            text = "Aucun ouvrage ne correspond à vos filtres",
            fontWeight = FontWeight.Bold,
            fontSize = 15.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Text(
            text = "Essayez d'élargir votre recherche ou changez les options de niveau et discipline.",
            fontSize = 13.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.8f),
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 24.dp).padding(top = 4.dp)
        )
    }
}

// Helpers for thematic UI branding based on Guinea's subjects
fun getSubjectColor(subj: String): Color {
    return when (subj) {
        "Mathématiques" -> Color(0xFF039BE5) // Light Blue
        "Physique", "Chimie" -> Color(0xFF8E24AA) // Purple
        "Biologie" -> Color(0xFF43A047) // Green
        "Français" -> Color(0xFFD81B60) // Pink
        "Anglais" -> Color(0xFF3949AB) // Dark Blue
        "Histoire" -> Color(0xFFE65100) // Deep Orange
        "Géographie" -> Color(0xFF00ACC1) // Teal
        "Philosophie" -> Color(0xFF5D4037) // Brown
        "Informatique" -> Color(0xFF00897B) // Cyan Green
        else -> Color(0xFF546E7A) // Gunmetal
    }
}

fun getBookSubjectIcon(subj: String): androidx.compose.ui.graphics.vector.ImageVector {
    return when (subj) {
        "Mathématiques" -> Icons.Default.Calculate
        "Physique", "Chimie" -> Icons.Default.Science
        "Biologie" -> Icons.Default.Psychology
        "Français" -> Icons.Default.RecordVoiceOver
        "Anglais" -> Icons.Default.Translate
        "Histoire" -> Icons.Default.HistoryEdu
        "Géographie" -> Icons.Default.Public
        "Philosophie" -> Icons.Default.SelfImprovement
        "Informatique" -> Icons.Default.Computer
        else -> Icons.Default.Book
    }
}

// Simulated textbook pages database helper
fun getSimulatedBookPageTitle(book: BookEntity, page: Int): String {
    return when (book.subject) {
        "Histoire" -> "Section $page : Les vagues d'indépendance de 1958"
        "Mathématiques" -> "Théorème d'Algèbre de base ($page)"
        "Physique" -> "Principes de Newton et Cinématique ($page)"
        "Géographie" -> "Etude régionale : Climat de la Guinée ($page)"
        else -> "Introduction pédagogique page $page"
    }
}

fun getSimulatedBookPageText(book: BookEntity, page: Int): String {
    return when (book.subject) {
        "Histoire" -> """
            À la suite du célèbre discours d'Ahmed Sékou Touré proclamant le refus de l'Union Française en septembre 1958, la Guinée décide courageusement de choisir l'indépendance souveraine...
            En proclamant « Nous préférons la liberté dans la pauvreté à la richesse dans l'esclavage », la population guinéenne a massivement voté 'NON' le 28 septembre 1958 avec un taux écrasant de 95%.
            
            Cette page $page explore les répercussions géopolitiques majeures de cet acte fondateur de souveraineté en Afrique subsaharienne. L'indépendance officielle est prononcée le 2 octobre 1958, créant la première république guinéenne unitaire...
        """.trimIndent()
        "Mathématiques" -> """
            Nous énonçons ici les propriétés clés d'une équation linéaire du premier degré à une inconnue de la forme ax + b = 0.
            Si a est différent de zéro, alors il existe une unique solution réelle notée x = -b/a.
            
            Notion d'espace vectoriel (page $page) : Un espace vectoriel E sur un corps commutatif K est un ensemble muni d'une loi de composition interne (l'addition vectorielle) et d'une loi de composition externe (la multiplication par un scalaire) satisfaisant aux huit axiomes fondamentaux d'algèbre linéaire structurée...
        """.trimIndent()
        "Géographie" -> """
            La géographie physique de la république de Guinée est traditionnellement subdivisée en quatre grandes régions naturelles distinctes possédant chacune un relief, un réseau hydrographique et un climat contrastés :
            
            1. La Basse-Guinée ou Guinée Maritime : Caractérisée par des plaines côtières recevant des précipitations intenses (environ 4000 mm de pluie par an à Conakry).
            2. La Moyenne-Guinée dominée par le massif pittoresque du Fouta-Djallon (hautes montagnes et canyons de grès). C'est le berceau des fleuves Sénégal, Gambie et Niger.
            3. La Haute-Guinée : Composée de savanes arborées s'étendant à perte de vue et irriguée par le fleuve Niger.
            
            (Page $page de l'ouvrage géographique de référence).
        """.trimIndent()
        else -> """
            Cette section d'étude didactique (page $page) présente les notions de cours essentielles et les exercices d'application corrigés du manuel scolaire '${book.title}', conçu conformément aux programmes d'éducation officiels.
            
            Il est fortement conseillé au lecteur de solliciter notre tuteur IA éducatif intégré à la plate-forme afin d'explorer de plus amples détails, de requérir un quiz d'évaluation thématique ou de s'exercer sur des thèmes similaires.
        """.trimIndent()
    }
}
