package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.lifecycleScope
import com.example.data.local.EducationDatabase
import com.example.data.repository.BookRepository
import com.example.data.repository.UserRepository
import com.example.ui.MainViewModel
import com.example.ui.MainViewModelFactory
import com.example.ui.screens.*
import com.example.ui.theme.MyApplicationTheme

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        // 1. Initialize DB and Repositories with standard constructor injection
        val database = EducationDatabase.getDatabase(applicationContext, lifecycleScope)
        val userRepository = UserRepository(database.userDao())
        val bookRepository = BookRepository(
            database.bookDao(),
            database.progressDao(),
            database.quizResultDao(),
            database.favoriteDao()
        )

        // 2. Instantiate MainViewModel passing factory dependencies
        val viewModel: MainViewModel by viewModels {
            MainViewModelFactory(userRepository, bookRepository)
        }

        setContent {
            MyApplicationTheme {
                val currentScreen by viewModel.currentScreen.collectAsState()

                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    when (currentScreen) {
                        "auth_login" -> LoginScreen(viewModel = viewModel)
                        "auth_signup" -> SignUpScreen(viewModel = viewModel)
                        "auth_forgot" -> ForgotPasswordScreen(viewModel = viewModel)
                        "home" -> MainAppScaffold(viewModel = viewModel)
                        else -> LoginScreen(viewModel = viewModel)
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainAppScaffold(viewModel: MainViewModel) {
    val currentUser by viewModel.currentUser.collectAsState()
    val activeSubTab by viewModel.activeSubTab.collectAsState()
    val notifications by viewModel.notificationsList.collectAsState()

    var showNotifDialog by remember { mutableStateOf(false) }
    val unreadCount = notifications.count { !it.isRead }

    // Responsive Adaptive layout selector
    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val isTablet = maxWidth >= 600.dp

        Scaffold(
            topBar = {
                TopAppBar(
                    title = {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "Guinée Livres",
                                fontWeight = FontWeight.Bold,
                                fontSize = 20.sp,
                                color = MaterialTheme.colorScheme.primary
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            // Small flag badge for Guinea identity
                            Row(modifier = Modifier.clip(RoundedCornerShape(2.dp))) {
                                Box(modifier = Modifier.size(5.dp, 12.dp).background(Color(0xFFC02A34))) // Red
                                Box(modifier = Modifier.size(5.dp, 12.dp).background(Color(0xFFDCA10D))) // Yellow
                                Box(modifier = Modifier.size(5.dp, 12.dp).background(Color(0xFF0E7A44))) // Green
                            }
                        }
                    },
                    actions = {
                        // Notifications Bell with dynamic counter
                        IconButton(
                            onClick = { showNotifDialog = true },
                            modifier = Modifier.testTag("notification_bell_button")
                        ) {
                            BadgedBox(
                                badge = {
                                    if (unreadCount > 0) {
                                        Badge(containerColor = MaterialTheme.colorScheme.tertiary) {
                                            Text("$unreadCount", color = Color.White, fontSize = 9.sp)
                                        }
                                    }
                                }
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Notifications,
                                    contentDescription = "Reminders"
                                )
                            }
                        }

                        // User profile sub-indicative role label
                        Text(
                            text = currentUser?.role ?: "",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier
                                .padding(end = 12.dp)
                                .clip(RoundedCornerShape(6.dp))
                                .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f))
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        )
                    },
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = MaterialTheme.colorScheme.surface
                    )
                )
            },
            bottomBar = {
                // Return bottom navigation only on Compact Screens (Phones)
                if (!isTablet) {
                    BottomNavigationBarSection(
                        activeSubTab = activeSubTab,
                        currentUser = currentUser,
                        onTabSelected = { viewModel.setSubTab(it) }
                    )
                }
            }
        ) { innerPadding ->
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                // If tablet, use Side Navigation-Rail
                if (isTablet) {
                    NavigationRailSection(
                        activeSubTab = activeSubTab,
                        currentUser = currentUser,
                        onTabSelected = { viewModel.setSubTab(it) }
                    )
                }

                // Main body layout content
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .weight(1f)
                ) {
                    when (activeSubTab) {
                        "library" -> LibraryScreen(viewModel = viewModel)
                        "tutor" -> TutorScreen(viewModel = viewModel)
                        "quiz" -> StudentSpaceScreen(viewModel = viewModel)
                        "teacher" -> TeacherSpaceScreen(viewModel = viewModel)
                        "admin" -> AdminDashboardScreen(viewModel = viewModel)
                        "profile" -> ProfileScreen(viewModel = viewModel)
                        else -> LibraryScreen(viewModel = viewModel)
                    }
                }
            }
        }
    }

    // Interactive Notification Tray Dialog
    if (showNotifDialog) {
        AlertDialog(
            onDismissRequest = { showNotifDialog = false },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.NotificationsActive,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Reminders & Examens", fontWeight = FontWeight.Bold, fontSize = 18.sp)
                }
            },
            text = {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 300.dp)
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    notifications.forEach { item ->
                        Card(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { viewModel.markNotificationRead(item.id) },
                            colors = CardDefaults.cardColors(
                                containerColor = if (item.isRead) MaterialTheme.colorScheme.surface else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f)
                            )
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(text = item.title, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                    if (!item.isRead) {
                                        Box(
                                            modifier = Modifier
                                                .size(8.dp)
                                                .clip(CircleShape)
                                                .background(MaterialTheme.colorScheme.tertiary)
                                        )
                                    }
                                }
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(text = item.message, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showNotifDialog = false }) {
                    Text("Fermer", fontWeight = FontWeight.Bold)
                }
            }
        )
    }
}

@Composable
fun BottomNavigationBarSection(
    activeSubTab: String,
    currentUser: com.example.data.model.UserEntity?,
    onTabSelected: (String) -> Unit
) {
    NavigationBar(
        modifier = Modifier.navigationBarsPadding(),
        containerColor = MaterialTheme.colorScheme.surface
    ) {
        NavigationBarItem(
            selected = activeSubTab == "library",
            onClick = { onTabSelected("library") },
            icon = { Icon(Icons.Default.MenuBook, contentDescription = "Bibliothèque") },
            label = { Text("Bibliothèque", fontSize = 11.sp) },
            modifier = Modifier.testTag("tab_library")
        )

        NavigationBarItem(
            selected = activeSubTab == "tutor",
            onClick = { onTabSelected("tutor") },
            icon = { Icon(Icons.Default.Psychology, contentDescription = "Tuteur IA") },
            label = { Text("Tuteur IA", fontSize = 11.sp) },
            modifier = Modifier.testTag("tab_tutor")
        )

        NavigationBarItem(
            selected = activeSubTab == "quiz",
            onClick = { onTabSelected("quiz") },
            icon = { Icon(Icons.Default.School, contentDescription = "Quiz") },
            label = { Text("Quiz/Lectures", fontSize = 11.sp) },
            modifier = Modifier.testTag("tab_quiz")
        )

        if (currentUser?.role == "Enseignant") {
            NavigationBarItem(
                selected = activeSubTab == "teacher",
                onClick = { onTabSelected("teacher") },
                icon = { Icon(Icons.Default.SupervisorAccount, contentDescription = "Gestion") },
                label = { Text("Espace Ens.", fontSize = 11.sp) },
                modifier = Modifier.testTag("tab_teacher")
            )
        }

        if (currentUser?.role == "Administrateur") {
            NavigationBarItem(
                selected = activeSubTab == "admin",
                onClick = { onTabSelected("admin") },
                icon = { Icon(Icons.Default.AdminPanelSettings, contentDescription = "Dashboard") },
                label = { Text("Admin", fontSize = 11.sp) },
                modifier = Modifier.testTag("tab_admin")
            )
        }

        NavigationBarItem(
            selected = activeSubTab == "profile",
            onClick = { onTabSelected("profile") },
            icon = { Icon(Icons.Default.Person, contentDescription = "Profil") },
            label = { Text("Mon Profil", fontSize = 11.sp) },
            modifier = Modifier.testTag("tab_profile")
        )
    }
}

@Composable
fun NavigationRailSection(
    activeSubTab: String,
    currentUser: com.example.data.model.UserEntity?,
    onTabSelected: (String) -> Unit
) {
    NavigationRail(
        containerColor = MaterialTheme.colorScheme.surface,
        modifier = Modifier.fillMaxHeight()
    ) {
        Spacer(modifier = Modifier.height(24.dp))

        NavigationRailItem(
            selected = activeSubTab == "library",
            onClick = { onTabSelected("library") },
            icon = { Icon(Icons.Default.MenuBook, contentDescription = "Bibliothèque") },
            label = { Text("Bibliothèque", fontSize = 10.sp) }
        )

        NavigationRailItem(
            selected = activeSubTab == "tutor",
            onClick = { onTabSelected("tutor") },
            icon = { Icon(Icons.Default.Psychology, contentDescription = "Tuteur") },
            label = { Text("Tuteur IA", fontSize = 10.sp) }
        )

        NavigationRailItem(
            selected = activeSubTab == "quiz",
            onClick = { onTabSelected("quiz") },
            icon = { Icon(Icons.Default.School, contentDescription = "Élève") },
            label = { Text("Quiz", fontSize = 10.sp) }
        )

        if (currentUser?.role == "Enseignant") {
            NavigationRailItem(
                selected = activeSubTab == "teacher",
                onClick = { onTabSelected("teacher") },
                icon = { Icon(Icons.Default.SupervisorAccount, contentDescription = "Enseignant") },
                label = { Text("Espace Ens.", fontSize = 10.sp) }
            )
        }

        if (currentUser?.role == "Administrateur") {
            NavigationRailItem(
                selected = activeSubTab == "admin",
                onClick = { onTabSelected("admin") },
                icon = { Icon(Icons.Default.AdminPanelSettings, contentDescription = "Admin") },
                label = { Text("Admin", fontSize = 10.sp) }
            )
        }

        NavigationRailItem(
            selected = activeSubTab == "profile",
            onClick = { onTabSelected("profile") },
            icon = { Icon(Icons.Default.Person, contentDescription = "Profil") },
            label = { Text("Profil", fontSize = 10.sp) }
        )
    }
}
