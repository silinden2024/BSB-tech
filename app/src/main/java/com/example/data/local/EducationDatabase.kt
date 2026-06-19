package com.example.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.example.data.model.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        UserEntity::class,
        BookEntity::class,
        ProgressEntity::class,
        QuizResultEntity::class,
        FavoriteEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class EducationDatabase : RoomDatabase() {

    abstract fun userDao(): UserDao
    abstract fun bookDao(): BookDao
    abstract fun progressDao(): ProgressDao
    abstract fun quizResultDao(): QuizResultDao
    abstract fun favoriteDao(): FavoriteDao

    companion object {
        @Volatile
        private var INSTANCE: EducationDatabase? = null

        fun getDatabase(context: Context, scope: CoroutineScope): EducationDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    EducationDatabase::class.java,
                    "guinee_livres_db"
                )
                    .addCallback(EducationDatabaseCallback(scope))
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }

    private class EducationDatabaseCallback(
        private val scope: CoroutineScope
    ) : RoomDatabase.Callback() {

        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            INSTANCE?.let { database ->
                scope.launch(Dispatchers.IO) {
                    val bookDao = database.bookDao()
                    val userDao = database.userDao()

                    // Populate initial books
                    val defaultBooks = listOf(
                        BookEntity(
                            id = "book_hist_lycee",
                            title = "Histoire de la Guinée (Terminale)",
                            author = "Mamadou Sow",
                            educationalLevel = "Lycée",
                            subject = "Histoire",
                            description = "Histoire complète de la République de Guinée depuis les grands royaumes historiques, la colonisation, l'indépendance de 1958 menée par Sékou Touré jusqu'à l'ère moderne de transition démocratique.",
                            pageCount = 280,
                            downloadCount = 420,
                            rating = 4.8f,
                            isPremium = false
                        ),
                        BookEntity(
                            id = "book_phys_college",
                            title = "Physique Élémentaire Volume 1",
                            author = "Dr. Amadou Diallo",
                            educationalLevel = "Collège",
                            subject = "Physique",
                            description = "Ce manuel de référence traite des notions fondamentales de mécanique générale, d'optique géométrique basique et d'électricité pour la classe de 10ème année guinéenne.",
                            pageCount = 180,
                            downloadCount = 310,
                            rating = 4.5f,
                            isPremium = false
                        ),
                        BookEntity(
                            id = "book_chem_lycee",
                            title = "Chimie Organique et Solutions",
                            author = "Prof. Fatoumata Condé",
                            educationalLevel = "Lycée",
                            subject = "Chimie",
                            description = "Un cours ultra-détaillé de chimie organique, de thermodynamique chimique et de réactions acido-basiques conçu spécifiquement pour le programme du Baccalauréat.",
                            pageCount = 220,
                            downloadCount = 250,
                            rating = 4.7f,
                            isPremium = false
                        ),
                        BookEntity(
                            id = "book_syll_primaire",
                            title = "Syllabaire Conakry de Lecture",
                            author = "Direction Nationale du Primaire",
                            educationalLevel = "Primaire",
                            subject = "Français",
                            description = "La méthode syllabique nationale éprouvée et agréée d'apprentissage rapide de la lecture en français, destinée aux élèves guinéens dès le CP-CE.",
                            pageCount = 95,
                            downloadCount = 890,
                            rating = 4.9f,
                            isPremium = false
                        ),
                        BookEntity(
                            id = "book_geo_college",
                            title = "Géographie Economique de la Guinée",
                            author = "Mamadou Bah",
                            educationalLevel = "Collège",
                            subject = "Géographie",
                            description = "Étude passionnante du relief, des fleuves d'Afrique de l'Ouest prenant leur source au Fouta, du climat et de l'hydrographie des quatre régions naturelles guinéennes.",
                            pageCount = 150,
                            downloadCount = 195,
                            rating = 4.4f,
                            isPremium = false
                        ),
                        BookEntity(
                            id = "book_info_univ",
                            title = "Algorithmique et structures de données",
                            author = "Dr. Seydou Keita",
                            educationalLevel = "Université",
                            subject = "Informatique",
                            description = "Une introduction fondamentale aux structures de données classiques, à l'analyse de complexité et aux algorithmes de tri à l'usage des départements MI de Guinée.",
                            pageCount = 350,
                            downloadCount = 150,
                            rating = 4.6f,
                            isPremium = true
                        ),
                        BookEntity(
                            id = "book_phil_lycee",
                            title = "Précis de Philosophie Générale",
                            author = "Mamadou Bella Barry",
                            educationalLevel = "Lycée",
                            subject = "Philosophie",
                            description = "Manuel didactique exhaustif abordant la métaphysique, l'éthique, la liberté et l'épistémologie pour toutes les options littéraires et scientifiques de Terminale.",
                            pageCount = 200,
                            downloadCount = 340,
                            rating = 4.3f,
                            isPremium = false
                        ),
                        BookEntity(
                            id = "book_math_univ",
                            title = "Algèbre Linéaire Fondamentale",
                            author = "Prof. Alpha Oumar",
                            educationalLevel = "Université",
                            subject = "Mathématiques",
                            description = "Cours d'algèbre linéaire supérieure supérieure : espaces vectoriels, déterminants, réduction d'endomorphismes et matrices avec corrigés méthodologiques.",
                            pageCount = 410,
                            downloadCount = 180,
                            rating = 4.7f,
                            isPremium = true
                        ),
                        BookEntity(
                            id = "book_svt_lycee",
                            title = "SVT Terminale : Biologie & Génétique",
                            author = "Sékou Mara",
                            educationalLevel = "Lycée",
                            subject = "Biologie",
                            description = "Biologie cellulaire, physiologie nerveuse, génétique humaine et géologie dynamique pour la préparation active à l'épreuve nationale de SVT.",
                            pageCount = 240,
                            downloadCount = 510,
                            rating = 4.6f,
                            isPremium = false
                        ),
                        BookEntity(
                            id = "book_ang_college",
                            title = "English for Guinean Schools",
                            author = "Rebecca Stone",
                            educationalLevel = "Collège",
                            subject = "Anglais",
                            description = "Livre d'anglais pratique conçu pour le premier cycle scolaire avec des dictées, du vocabulaire adapté et des notions de conjugaison usuelles.",
                            pageCount = 140,
                            downloadCount = 610,
                            rating = 4.2f,
                            isPremium = false
                        )
                    )
                    bookDao.insertBooks(defaultBooks)

                    // Seed some initial accounts too
                    val defaultAdmin = UserEntity(
                        email = "admin@guineelivres.gn",
                        name = "Diallo Admin",
                        role = "Administrateur",
                        schoolLevel = "Université",
                        score = 250,
                        badgesJoined = "Pionnier, Administrateur"
                    )
                    val defaultTeacher = UserEntity(
                        email = "bah@guineelivres.gn",
                        name = "M. Thierno Bah",
                        role = "Enseignant",
                        schoolLevel = "Lycée",
                        score = 150,
                        badgesJoined = "Éminent Enseignant, Formateur"
                    )
                    val defaultStudent = UserEntity(
                        email = "silas@guineelivres.gn",
                        name = "Silas Traoré",
                        role = "Élève",
                        schoolLevel = "Collège",
                        score = 50,
                        badgesJoined = "Premier Pas, Explorateur"
                    )

                    userDao.insertUser(defaultAdmin)
                    userDao.insertUser(defaultTeacher)
                    userDao.insertUser(defaultStudent)
                }
            }
        }
    }
}
