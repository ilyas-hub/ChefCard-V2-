/*
 * ChefCards - Modern Recipe Management Application
 * Created by Mohd Ilyas Shaikh
 * 
 * Features: Dark Mode, Preloaded Recipes, Drag & Drop, Advanced Search
 * Built with vanilla HTML, CSS, and JavaScript
 */

// ================================================
// APPLICATION STATE & CONFIGURATION
// ================================================

const APP_CONFIG = {
    STORAGE_KEY: 'chefcards.recipes',
    THEME_STORAGE_KEY: 'chefcards.theme',
    DARK_MODE_KEY: 'chefcards.darkMode',
    MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
    SUPPORTED_THEMES: ['minimal', 'classic', 'modern-dark', 'playful', 'elegant'],
    PRELOADED_RECIPES: [
        {
            id: 1,
            title: "Classic Pancakes",
            prepTime: 10,
            cookTime: 15,
            servings: 4,
            category: "breakfast",
            tags: ["quick", "family-favorite", "fluffy"],
            ingredients: [
                "2 cups all-purpose flour",
                "2 tablespoons sugar",
                "2 teaspoons baking powder",
                "1 teaspoon salt",
                "2 large eggs",
                "1¾ cups milk",
                "¼ cup melted butter",
                "1 teaspoon vanilla extract"
            ],
            instructions: [
                "In a large bowl, whisk together flour, sugar, baking powder, and salt.",
                "In another bowl, beat eggs and then whisk in milk, melted butter, and vanilla.",
                "Pour the wet ingredients into the dry ingredients and stir just until combined. Don't overmix.",
                "Heat a lightly greased griddle or non-stick pan over medium heat.",
                "Pour ¼ cup of batter for each pancake onto the griddle.",
                "Cook until bubbles form on surface and edges look dry, about 2-3 minutes.",
                "Flip and cook until golden brown on the other side, about 1-2 minutes.",
                "Serve immediately with butter and maple syrup."
            ],
            theme: "classic",
            imageBase64: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 2,
            title: "Spaghetti Bolognese",
            prepTime: 20,
            cookTime: 45,
            servings: 6,
            category: "main",
            tags: ["italian", "comfort-food", "pasta"],
            ingredients: [
                "1 lb ground beef",
                "1 onion, finely chopped",
                "2 carrots, finely chopped",
                "2 celery stalks, finely chopped",
                "4 garlic cloves, minced",
                "1 can (28 oz) crushed tomatoes",
                "2 tablespoons tomato paste",
                "1 cup red wine",
                "2 bay leaves",
                "1 tsp dried oregano",
                "Salt and pepper to taste",
                "1 lb spaghetti",
                "Fresh basil and Parmesan cheese for serving"
            ],
            instructions: [
                "Heat oil in a large pot over medium-high heat. Add ground beef and cook until browned.",
                "Add onion, carrots, and celery. Cook until vegetables are softened, about 8 minutes.",
                "Add garlic and cook for another minute until fragrant.",
                "Stir in tomato paste and cook for 2 minutes.",
                "Add wine and let it simmer until reduced by half.",
                "Add crushed tomatoes, bay leaves, oregano, salt, and pepper.",
                "Bring to a boil, then reduce heat and simmer for 30-40 minutes, stirring occasionally.",
                "Meanwhile, cook spaghetti according to package directions.",
                "Remove bay leaves from sauce and serve over pasta with fresh basil and Parmesan."
            ],
            theme: "elegant",
            imageBase64: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        {
            id: 3,
            title: "Fresh Garden Salad",
            prepTime: 15,
            cookTime: 0,
            servings: 4,
            category: "salad",
            tags: ["healthy", "vegetarian", "fresh", "light"],
            ingredients: [
                "6 cups mixed greens (lettuce, spinach, arugula)",
                "1 cucumber, sliced",
                "2 tomatoes, cut into wedges",
                "1 red onion, thinly sliced",
                "1 bell pepper, sliced",
                "¼ cup olive oil",
                "2 tablespoons balsamic vinegar",
                "1 tablespoon honey",
                "1 teaspoon Dijon mustard",
                "Salt and pepper to taste",
                "¼ cup crumbled feta cheese",
                "¼ cup toasted nuts (optional)"
            ],
            instructions: [
                "Wash and dry all vegetables thoroughly.",
                "In a large salad bowl, combine mixed greens, cucumber, tomatoes, red onion, and bell pepper.",
                "In a small bowl, whisk together olive oil, balsamic vinegar, honey, and Dijon mustard.",
                "Season the dressing with salt and pepper to taste.",
                "Drizzle the dressing over the salad and toss gently to combine.",
                "Top with crumbled feta cheese and toasted nuts if desired.",
                "Serve immediately for best freshness."
            ],
            theme: "playful",
            imageBase64: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }
    ]
};

let appState = {
    recipes: [],
    currentRecipeId: null,
    currentTheme: 'minimal',
    isDarkMode: false,
    idCounter: 4, // Starting at 4 since preloaded recipes use 1-3
    searchQuery: '',
    categoryFilter: '',
    dragState: {
        draggedElement: null,
        draggedIndex: null,
        listType: null
    }
};

// ================================================
// INITIALIZATION
// ================================================

document.addEventListener('DOMContentLoaded', function() {
    init();
});

function init() {
    try {
        loadAppState();
        preloadRecipesIfNeeded();
        setupEventListeners();
        setupDragAndDrop();
        applyTheme(appState.currentTheme);
        applyDarkMode(appState.isDarkMode);
        renderRecipeList();
        showPlaceholder();
        updateFloatingActionBar();
        updateCurrentThemeLabel();
        console.log('🍳 ChefCards initialized successfully');
    } catch (error) {
        console.error('Error initializing ChefCards:', error);
        showErrorMessage('Failed to initialize application. Please refresh the page.');
    }
}

// ================================================
// STATE MANAGEMENT
// ================================================

function loadAppState() {
    // Load recipes
    const storedRecipes = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    if (storedRecipes) {
        try {
            appState.recipes = JSON.parse(storedRecipes);
            if (appState.recipes.length > 0) {
                const maxId = Math.max(...appState.recipes.map(r => r.id || 0));
                appState.idCounter = maxId + 1;
            }
        } catch (error) {
            console.error('Error loading recipes:', error);
            appState.recipes = [];
        }
    }

    // Load theme
    const savedTheme = localStorage.getItem(APP_CONFIG.THEME_STORAGE_KEY);
    if (savedTheme && APP_CONFIG.SUPPORTED_THEMES.includes(savedTheme)) {
        appState.currentTheme = savedTheme;
    }

    // Load dark mode preference
    const savedDarkMode = localStorage.getItem(APP_CONFIG.DARK_MODE_KEY);
    appState.isDarkMode = savedDarkMode === 'true';
}

function saveRecipesToStorage() {
    try {
        localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(appState.recipes));
    } catch (error) {
        console.error('Error saving recipes:', error);
        showErrorMessage('Error saving recipes. Your changes may not be saved.');
    }
}

function saveThemePreference() {
    localStorage.setItem(APP_CONFIG.THEME_STORAGE_KEY, appState.currentTheme);
}

function saveDarkModePreference() {
    localStorage.setItem(APP_CONFIG.DARK_MODE_KEY, appState.isDarkMode.toString());
}

function preloadRecipesIfNeeded() {
    if (appState.recipes.length === 0) {
        appState.recipes = [...APP_CONFIG.PRELOADED_RECIPES];
        saveRecipesToStorage();
        console.log('📚 Preloaded sample recipes');
    }
}

// ================================================
// EVENT LISTENERS
// ================================================

function setupEventListeners() {
    // Dark mode toggle
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', toggleDarkMode);
    }

    // Mobile menu toggle
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const recipeSidebar = document.getElementById('recipeSidebar');
    const mobileOverlay = document.getElementById('mobileOverlay');
    
    if (mobileMenuToggle && recipeSidebar && mobileOverlay) {
        mobileMenuToggle.addEventListener('click', () => toggleMobileMenu(true));
        mobileOverlay.addEventListener('click', () => toggleMobileMenu(false));
    }

    // Global search
    const globalSearch = document.getElementById('globalSearch');
    if (globalSearch) {
        globalSearch.addEventListener('input', debounce(handleGlobalSearch, 300));
    }

    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', handleCategoryFilter);
    }

    // Theme selector
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
        themeSelect.value = appState.currentTheme;
        themeSelect.addEventListener('change', (e) => applyTheme(e.target.value));
    }

    // Recipe management buttons
    const newRecipeBtn = document.getElementById('newRecipeBtn');
    const saveRecipeBtn = document.getElementById('saveRecipeBtn');
    const deleteRecipeBtn = document.getElementById('deleteRecipeBtn');
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    const exportJsonBtn = document.getElementById('exportJsonBtn');
    const printAllBtn = document.getElementById('printAllBtn');
    const exportAllBtn = document.getElementById('exportAllBtn');
    const importFile = document.getElementById('importFile');

    if (newRecipeBtn) newRecipeBtn.addEventListener('click', handleNewRecipe);
    if (saveRecipeBtn) saveRecipeBtn.addEventListener('click', handleSaveRecipe);
    if (deleteRecipeBtn) deleteRecipeBtn.addEventListener('click', handleDeleteRecipe);
    if (exportPdfBtn) exportPdfBtn.addEventListener('click', () => exportRecipePDF(appState.currentRecipeId));
    if (exportJsonBtn) exportJsonBtn.addEventListener('click', () => exportRecipeJSON(appState.currentRecipeId));
    if (printAllBtn) printAllBtn.addEventListener('click', printAllRecipes);
    if (exportAllBtn) exportAllBtn.addEventListener('click', exportAllJSON);
    if (importFile) importFile.addEventListener('change', handleImportJSON);

    // Form elements
    const recipeTitle = document.getElementById('recipeTitle');
    const prepTime = document.getElementById('prepTime');
    const cookTime = document.getElementById('cookTime');
    const servings = document.getElementById('servings');
    const category = document.getElementById('category');
    const tags = document.getElementById('tags');
    const recipeImage = document.getElementById('recipeImage');

    if (recipeTitle) recipeTitle.addEventListener('input', debounce(updatePreview, 300));
    if (prepTime) prepTime.addEventListener('input', debounce(updatePreview, 300));
    if (cookTime) cookTime.addEventListener('input', debounce(updatePreview, 300));
    if (servings) servings.addEventListener('input', debounce(updatePreview, 300));
    if (category) category.addEventListener('change', updatePreview);
    if (tags) tags.addEventListener('input', debounce(updatePreview, 300));
    if (recipeImage) recipeImage.addEventListener('change', handleImageUpload);

    // Ingredient and instruction buttons
    const addIngredientBtn = document.getElementById('addIngredientBtn');
    const addInstructionBtn = document.getElementById('addInstructionBtn');
    const ingredientInput = document.getElementById('ingredientInput');
    const instructionInput = document.getElementById('instructionInput');

    if (addIngredientBtn) addIngredientBtn.addEventListener('click', addIngredient);
    if (addInstructionBtn) addInstructionBtn.addEventListener('click', addInstruction);

    if (ingredientInput) {
        ingredientInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addIngredient();
            }
        });
    }

    if (instructionInput) {
        instructionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                addInstruction();
            }
        });
    }

    // Section collapse/expand
    document.addEventListener('click', handleSectionToggle);

    // Global keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);

    // Auto-save
    setInterval(saveRecipesToStorage, 30000);
}

function handleSectionToggle(e) {
    if (e.target.classList.contains('section-toggle') || e.target.closest('.section-header')) {
        const header = e.target.closest('.section-header');
        if (header) {
            const content = header.nextElementSibling;
            const toggle = header.querySelector('.section-toggle');
            
            if (content && toggle) {
                const isExpanded = content.classList.contains('expanded');
                
                if (isExpanded) {
                    content.classList.remove('expanded');
                    toggle.textContent = '+';
                } else {
                    content.classList.add('expanded');
                    toggle.textContent = '−';
                }
            }
        }
    }
}

function handleKeyboardShortcuts(event) {
    // Ignore shortcuts when typing in inputs
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return;
    }

    const isCtrlOrCmd = event.ctrlKey || event.metaKey;

    if (isCtrlOrCmd) {
        switch (event.key) {
            case 's':
                event.preventDefault();
                handleSaveRecipe();
                break;
            case 'n':
                event.preventDefault();
                handleNewRecipe();
                break;
            case 'p':
                event.preventDefault();
                exportRecipePDF(appState.currentRecipeId);
                break;
            case 'd':
                event.preventDefault();
                toggleDarkMode();
                break;
        }
    }
}

// ================================================
// DARK MODE
// ================================================

function toggleDarkMode() {
    appState.isDarkMode = !appState.isDarkMode;
    applyDarkMode(appState.isDarkMode);
    saveDarkModePreference();
    showSuccessMessage(`${appState.isDarkMode ? 'Dark' : 'Light'} mode enabled`);
}

function applyDarkMode(isDark) {
    document.body.classList.toggle('dark-mode', isDark);
    document.body.classList.toggle('light-mode', !isDark);
}

// ================================================
// THEME MANAGEMENT
// ================================================

function applyTheme(themeName) {
    if (!APP_CONFIG.SUPPORTED_THEMES.includes(themeName)) {
        console.warn(`Invalid theme: ${themeName}. Falling back to minimal.`);
        themeName = 'minimal';
    }

    // Remove existing theme classes
    APP_CONFIG.SUPPORTED_THEMES.forEach(theme => {
        document.body.classList.remove(`theme-${theme}`);
    });

    // Apply new theme
    document.body.classList.add(`theme-${themeName}`);
    appState.currentTheme = themeName;

    // Update theme selector
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
        themeSelect.value = themeName;
    }

    // Update theme indicator
    updateCurrentThemeLabel();

    // Save preference
    saveThemePreference();

    // Add smooth transition
    document.body.style.transition = 'all 0.3s ease';
    setTimeout(() => {
        document.body.style.transition = '';
    }, 300);
}

function updateCurrentThemeLabel() {
    const label = document.getElementById('currentThemeLabel');
    if (label) {
        const themeNames = {
            'minimal': 'Minimal Theme',
            'classic': 'Classic Cookbook',
            'modern-dark': 'Modern Dark',
            'playful': 'Playful Colorful',
            'elegant': 'Elegant'
        };
        label.textContent = themeNames[appState.currentTheme] || 'Custom Theme';
    }
}

// ================================================
// MOBILE MENU
// ================================================

function toggleMobileMenu(open) {
    const sidebar = document.getElementById('recipeSidebar');
    const overlay = document.getElementById('mobileOverlay');
    
    if (sidebar && overlay) {
        sidebar.classList.toggle('open', open);
        overlay.classList.toggle('active', open);
        
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }
}

// ================================================
// SEARCH & FILTERING
// ================================================

function handleGlobalSearch(e) {
    appState.searchQuery = e.target.value.toLowerCase().trim();
    renderRecipeList();
}

function handleCategoryFilter(e) {
    appState.categoryFilter = e.target.value;
    renderRecipeList();
}

function filterRecipes() {
    return appState.recipes.filter(recipe => {
        // Search query filter
        if (appState.searchQuery) {
            const searchTerm = appState.searchQuery;
            const searchableText = [
                recipe.title,
                recipe.category,
                ...(recipe.tags || []),
                ...(recipe.ingredients || []),
                ...(recipe.instructions || [])
            ].join(' ').toLowerCase();

            if (!searchableText.includes(searchTerm)) {
                return false;
            }
        }

        // Category filter
        if (appState.categoryFilter && recipe.category !== appState.categoryFilter) {
            return false;
        }

        return true;
    });
}

// ================================================
// RECIPE MANAGEMENT
// ================================================

function createNewRecipe() {
    return {
        id: appState.idCounter++,
        title: '',
        prepTime: 0,
        cookTime: 0,
        servings: 1,
        category: '',
        tags: [],
        ingredients: [],
        instructions: [],
        theme: appState.currentTheme,
        imageBase64: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
}

function getCurrentRecipeData() {
    const ingredients = getIngredientsList();
    const instructions = getInstructionsList();
    const tagsValue = document.getElementById('tags').value || '';
    const tags = tagsValue.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

    return {
        title: document.getElementById('recipeTitle').value.trim() || 'Untitled Recipe',
        prepTime: parseInt(document.getElementById('prepTime').value) || 0,
        cookTime: parseInt(document.getElementById('cookTime').value) || 0,
        servings: parseInt(document.getElementById('servings').value) || 1,
        category: document.getElementById('category').value || '',
        tags: tags,
        ingredients: ingredients,
        instructions: instructions,
        theme: appState.currentTheme,
        imageBase64: getCurrentImageBase64(),
        updatedAt: new Date().toISOString()
    };
}

function loadRecipe(id) {
    const recipe = appState.recipes.find(r => r.id === id);
    if (!recipe) {
        showErrorMessage('Recipe not found');
        return;
    }

    appState.currentRecipeId = id;
    populateFormWithRecipe(recipe);
    applyTheme(recipe.theme || appState.currentTheme);
    updatePreview();
    updateFloatingActionBar();
    renderRecipeList();
    
    // Close mobile menu if open
    toggleMobileMenu(false);
    
    showSuccessMessage(`Loaded "${recipe.title}"`);
}

function saveRecipe(recipeData) {
    if (appState.currentRecipeId) {
        // Update existing recipe
        const index = appState.recipes.findIndex(r => r.id === appState.currentRecipeId);
        if (index !== -1) {
            appState.recipes[index] = { ...appState.recipes[index], ...recipeData };
        }
    } else {
        // Create new recipe
        const newRecipe = {
            ...createNewRecipe(),
            ...recipeData
        };
        appState.recipes.push(newRecipe);
        appState.currentRecipeId = newRecipe.id;
    }
    
    saveRecipesToStorage();
    renderRecipeList();
    updateFloatingActionBar();
}

function deleteRecipe(id) {
    const recipe = appState.recipes.find(r => r.id === id);
    if (!recipe) return;

    if (confirm(`Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`)) {
        appState.recipes = appState.recipes.filter(r => r.id !== id);
        
        if (appState.currentRecipeId === id) {
            appState.currentRecipeId = null;
            clearForm();
            showPlaceholder();
            updateFloatingActionBar();
        }
        
        saveRecipesToStorage();
        renderRecipeList();
        showSuccessMessage('Recipe deleted successfully');
    }
}

// ================================================
// FORM MANAGEMENT
// ================================================

function populateFormWithRecipe(recipe) {
    document.getElementById('recipeTitle').value = recipe.title || '';
    document.getElementById('prepTime').value = recipe.prepTime || '';
    document.getElementById('cookTime').value = recipe.cookTime || '';
    document.getElementById('servings').value = recipe.servings || '';
    document.getElementById('category').value = recipe.category || '';
    document.getElementById('tags').value = (recipe.tags || []).join(', ');

    // Clear and populate ingredients
    clearIngredientsList();
    (recipe.ingredients || []).forEach(ingredient => {
        addIngredientToList(ingredient);
    });

    // Clear and populate instructions
    clearInstructionsList();
    (recipe.instructions || []).forEach(instruction => {
        addInstructionToList(instruction);
    });

    // Handle recipe image
    if (recipe.imageBase64) {
        displayRecipeImage(recipe.imageBase64);
    } else {
        clearRecipeImage();
    }
}

function clearForm() {
    document.getElementById('recipeTitle').value = '';
    document.getElementById('prepTime').value = '';
    document.getElementById('cookTime').value = '';
    document.getElementById('servings').value = '';
    document.getElementById('category').value = '';
    document.getElementById('tags').value = '';
    document.getElementById('recipeImage').value = '';
    
    clearIngredientsList();
    clearInstructionsList();
    clearRecipeImage();
    updatePreview();
}

// ================================================
// INGREDIENTS MANAGEMENT
// ================================================

function addIngredient() {
    const input = document.getElementById('ingredientInput');
    const value = input.value.trim();
    
    if (value) {
        addIngredientToList(value);
        input.value = '';
        input.focus();
        updatePreview();
        
        // Add bounce animation
        const list = document.getElementById('ingredientsList');
        if (list.lastElementChild) {
            list.lastElementChild.classList.add('fade-in');
        }
    }
}

function addIngredientToList(text) {
    const list = document.getElementById('ingredientsList');
    const item = createSortableItem(text, 'ingredient', list.children.length);
    list.appendChild(item);
}

function removeIngredient(button) {
    const item = button.closest('.sortable-item');
    if (item) {
        item.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (item.parentNode) {
                item.parentNode.removeChild(item);
                renumberItems('ingredientsList');
                updatePreview();
            }
        }, 300);
    }
}

function getIngredientsList() {
    const items = document.querySelectorAll('#ingredientsList .item-text');
    return Array.from(items).map(item => item.textContent.trim()).filter(text => text.length > 0);
}

function clearIngredientsList() {
    document.getElementById('ingredientsList').innerHTML = '';
}

// ================================================
// INSTRUCTIONS MANAGEMENT
// ================================================

function addInstruction() {
    const input = document.getElementById('instructionInput');
    const value = input.value.trim();
    
    if (value) {
        addInstructionToList(value);
        input.value = '';
        input.focus();
        updatePreview();
        
        // Add bounce animation
        const list = document.getElementById('instructionsList');
        if (list.lastElementChild) {
            list.lastElementChild.classList.add('fade-in');
        }
    }
}

function addInstructionToList(text) {
    const list = document.getElementById('instructionsList');
    const item = createSortableItem(text, 'instruction', list.children.length + 1);
    list.appendChild(item);
}

function removeInstruction(button) {
    const item = button.closest('.sortable-item');
    if (item) {
        item.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (item.parentNode) {
                item.parentNode.removeChild(item);
                renumberItems('instructionsList');
                updatePreview();
            }
        }, 300);
    }
}

function getInstructionsList() {
    const items = document.querySelectorAll('#instructionsList .item-text');
    return Array.from(items).map(item => item.textContent.trim()).filter(text => text.length > 0);
}

function clearInstructionsList() {
    document.getElementById('instructionsList').innerHTML = '';
}

// ================================================
// DRAG AND DROP FUNCTIONALITY
// ================================================

function createSortableItem(text, type, number) {
    const item = document.createElement('div');
    item.className = 'sortable-item';
    item.draggable = true;
    item.dataset.type = type;
    
    const isInstruction = type === 'instruction';
    
    item.innerHTML = `
        <span class="drag-handle">⋮⋮</span>
        ${isInstruction ? `<span class="item-number">${number}</span>` : ''}
        <span class="item-text">${escapeHtml(text)}</span>
        <button class="remove-item-btn" onclick="remove${isInstruction ? 'Instruction' : 'Ingredient'}(this)" aria-label="Remove ${type}">×</button>
    `;
    
    return item;
}

function setupDragAndDrop() {
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('dragenter', handleDragEnter);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('drop', handleDrop);
    document.addEventListener('dragend', handleDragEnd);
}

function handleDragStart(e) {
    if (!e.target.classList.contains('sortable-item')) return;
    
    const listContainer = e.target.closest('.sortable-list');
    if (!listContainer) return;

    appState.dragState.draggedElement = e.target;
    appState.dragState.draggedIndex = Array.from(listContainer.children).indexOf(e.target);
    appState.dragState.listType = listContainer.dataset.listType;
    
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.outerHTML);
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    if (e.target.classList.contains('sortable-list') || e.target.closest('.sortable-list')) {
        const list = e.target.classList.contains('sortable-list') ? e.target : e.target.closest('.sortable-list');
        if (list.dataset.listType === appState.dragState.listType) {
            list.classList.add('drag-over');
        }
    }
}

function handleDragLeave(e) {
    if (e.target.classList.contains('sortable-list')) {
        // Only remove highlight if we're actually leaving the list
        if (!e.target.contains(e.relatedTarget)) {
            e.target.classList.remove('drag-over');
        }
    }
}

function handleDrop(e) {
    e.preventDefault();
    
    const listContainer = e.target.classList.contains('sortable-list') ? 
        e.target : e.target.closest('.sortable-list');
    
    if (!listContainer || listContainer.dataset.listType !== appState.dragState.listType) {
        return;
    }

    listContainer.classList.remove('drag-over');
    
    const draggedElement = appState.dragState.draggedElement;
    if (!draggedElement) return;

    // Determine drop position
    const afterElement = getDragAfterElement(listContainer, e.clientY);
    
    if (afterElement == null) {
        listContainer.appendChild(draggedElement);
    } else {
        listContainer.insertBefore(draggedElement, afterElement);
    }

    // Renumber if instructions
    if (appState.dragState.listType === 'instructions') {
        renumberItems(listContainer.id);
    }

    updatePreview();
    showSuccessMessage('Items reordered');
}

function handleDragEnd(e) {
    if (appState.dragState.draggedElement) {
        appState.dragState.draggedElement.classList.remove('dragging');
    }
    
    // Clean up drag state
    appState.dragState = {
        draggedElement: null,
        draggedIndex: null,
        listType: null
    };
    
    // Remove all drag-over classes
    document.querySelectorAll('.sortable-list').forEach(list => {
        list.classList.remove('drag-over');
    });
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.sortable-item:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function renumberItems(listId) {
    const list = document.getElementById(listId);
    if (!list) return;
    
    const items = list.querySelectorAll('.sortable-item');
    items.forEach((item, index) => {
        const numberSpan = item.querySelector('.item-number');
        if (numberSpan) {
            numberSpan.textContent = index + 1;
        }
    });
}

// ================================================
// IMAGE HANDLING
// ================================================

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        showErrorMessage('Please select a valid image file.');
        event.target.value = '';
        return;
    }

    // Validate file size
    if (file.size > APP_CONFIG.MAX_IMAGE_SIZE) {
        showErrorMessage('Image size must be less than 5MB. Please choose a smaller image.');
        event.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const base64 = e.target.result;
        displayRecipeImage(base64);
        updatePreview();
        showSuccessMessage('Image uploaded successfully');
    };
    reader.onerror = function() {
        showErrorMessage('Error reading image file.');
        event.target.value = '';
    };
    reader.readAsDataURL(file);
}

function displayRecipeImage(base64) {
    const container = document.getElementById('recipeImageContainer');
    const img = document.getElementById('recipeImagePreview');
    
    if (container && img) {
        img.src = base64;
        container.style.display = 'block';
    }
}

function clearRecipeImage() {
    const container = document.getElementById('recipeImageContainer');
    const img = document.getElementById('recipeImagePreview');
    
    if (container && img) {
        img.src = '';
        container.style.display = 'none';
    }
}

function getCurrentImageBase64() {
    const img = document.getElementById('recipeImagePreview');
    return img && img.src && img.src.startsWith('data:') ? img.src : null;
}

// ================================================
// PREVIEW RENDERING
// ================================================

function updatePreview() {
    const recipeData = getCurrentRecipeData();
    hidePlaceholder();
    renderPreview(recipeData);
}

function renderPreview(recipe) {
    // Update recipe title
    const titleElement = document.getElementById('recipeTitlePreview');
    if (titleElement) {
        titleElement.textContent = recipe.title || 'Recipe Title';
    }

    // Update timing information
    updateMetaItem('prepTimePreview', recipe.prepTime, 'min');
    updateMetaItem('cookTimePreview', recipe.cookTime, 'min');
    updateMetaItem('servingsPreview', recipe.servings, '');

    // Update category and tags
    updateCategoryAndTags(recipe);

    // Update ingredients
    updateIngredientsList(recipe.ingredients);

    // Update instructions
    updateInstructionsList(recipe.instructions);

    // Update recipe image
    updateRecipeImage(recipe.imageBase64);
}

function updateMetaItem(elementId, value, suffix) {
    const element = document.getElementById(elementId);
    if (element) {
        const valueSpan = element.querySelector('.value');
        if (valueSpan) {
            valueSpan.textContent = `${value || 0}${suffix ? ' ' + suffix : ''}`;
        }
    }
}

function updateCategoryAndTags(recipe) {
    // Update category
    const categoryElement = document.getElementById('categoryPreview');
    if (categoryElement) {
        if (recipe.category) {
            // Add emoji prefix based on category
            const categoryEmojis = {
                'appetizer': '🥗',
                'main': '🍽️',
                'dessert': '🍰',
                'side': '🥘',
                'soup': '🍲',
                'salad': '🥙',
                'beverage': '🥤',
                'breakfast': '🥞'
            };
            const emoji = categoryEmojis[recipe.category] || '🍽️';
            categoryElement.textContent = `${emoji} ${recipe.category}`;
            categoryElement.style.display = 'inline-block';
        } else {
            categoryElement.style.display = 'none';
        }
    }

    // Update tags
    const tagsContainer = document.getElementById('tagsPreview');
    if (tagsContainer) {
        tagsContainer.innerHTML = '';
        if (recipe.tags && recipe.tags.length > 0) {
            recipe.tags.forEach(tag => {
                const tagElement = document.createElement('span');
                tagElement.className = 'tag';
                tagElement.textContent = tag;
                tagsContainer.appendChild(tagElement);
            });
        }
    }
}

function updateIngredientsList(ingredients) {
    const list = document.getElementById('ingredientsPreview');
    if (!list) return;

    list.innerHTML = '';
    
    if (ingredients && ingredients.length > 0) {
        ingredients.forEach(ingredient => {
            const li = document.createElement('li');
            li.textContent = ingredient;
            list.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = 'No ingredients added yet';
        li.style.fontStyle = 'italic';
        li.style.opacity = '0.6';
        list.appendChild(li);
    }
}

function updateInstructionsList(instructions) {
    const list = document.getElementById('instructionsPreview');
    if (!list) return;

    list.innerHTML = '';
    
    if (instructions && instructions.length > 0) {
        instructions.forEach(instruction => {
            const li = document.createElement('li');
            li.textContent = instruction;
            list.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = 'No instructions added yet';
        li.style.fontStyle = 'italic';
        li.style.opacity = '0.6';
        list.appendChild(li);
    }
}

function updateRecipeImage(imageBase64) {
    const container = document.getElementById('recipeImageContainer');
    const img = document.getElementById('recipeImagePreview');
    
    if (container && img) {
        if (imageBase64) {
            img.src = imageBase64;
            container.style.display = 'block';
        } else {
            container.style.display = 'none';
        }
    }
}

function showPlaceholder() {
    const placeholder = document.getElementById('placeholderContent');
    const content = document.getElementById('recipeContent');
    
    if (placeholder && content) {
        placeholder.style.display = 'block';
        content.style.display = 'none';
    }
}

function hidePlaceholder() {
    const placeholder = document.getElementById('placeholderContent');
    const content = document.getElementById('recipeContent');
    
    if (placeholder && content) {
        placeholder.style.display = 'none';
        content.style.display = 'block';
    }
}

// ================================================
// RECIPE LIST RENDERING
// ================================================

function renderRecipeList() {
    const container = document.getElementById('recipeList');
    if (!container) return;

    const filteredRecipes = filterRecipes();

    if (filteredRecipes.length === 0) {
        const emptyMessage = appState.searchQuery || appState.categoryFilter ? 
            'No recipes match your search criteria.' :
            'No recipes saved yet. Create your first recipe!';
            
        container.innerHTML = `
            <div class="empty-state">
                <div class="placeholder-icon">🔍</div>
                <p>${emptyMessage}</p>
            </div>
        `;
        return;
    }

    // Sort recipes by creation date (newest first)
    const sortedRecipes = [...filteredRecipes].sort((a, b) => 
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    const recipesHTML = sortedRecipes.map(recipe => {
        const isActive = recipe.id === appState.currentRecipeId;
        const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);
        const createdDate = new Date(recipe.createdAt).toLocaleDateString();
        
        // Category emoji
        const categoryEmojis = {
            'appetizer': '🥗',
            'main': '🍽️',
            'dessert': '🍰',
            'side': '🥘',
            'soup': '🍲',
            'salad': '🥙',
            'beverage': '🥤',
            'breakfast': '🥞'
        };
        const categoryEmoji = categoryEmojis[recipe.category] || '🍽️';
        
        return `
            <div class="recipe-item ${isActive ? 'active' : ''}" onclick="loadRecipe(${recipe.id})" role="button" tabindex="0">
                ${recipe.imageBase64 ? `<img src="${recipe.imageBase64}" alt="${recipe.title}" class="recipe-thumbnail" />` : ''}
                <h4>${escapeHtml(recipe.title)}</h4>
                <div class="recipe-meta">
                    <span>${totalTime} min</span>
                    <span>•</span>
                    <span>${categoryEmoji} ${recipe.category || 'No category'}</span>
                    <span>•</span>
                    <span>${createdDate}</span>
                </div>
                ${recipe.tags && recipe.tags.length > 0 ? `
                    <div class="recipe-tags-mini">
                        ${recipe.tags.slice(0, 3).map(tag => `<span class="tag-mini">${escapeHtml(tag)}</span>`).join('')}
                        ${recipe.tags.length > 3 ? `<span class="tag-mini">+${recipe.tags.length - 3}</span>` : ''}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');

    container.innerHTML = recipesHTML;
}

// ================================================
// EVENT HANDLERS
// ================================================

function handleNewRecipe() {
    if (hasUnsavedChanges()) {
        if (!confirm('You have unsaved changes. Are you sure you want to create a new recipe?')) {
            return;
        }
    }
    
    appState.currentRecipeId = null;
    clearForm();
    showPlaceholder();
    updateFloatingActionBar();
    renderRecipeList();
    showSuccessMessage('New recipe created. Start adding details!');
}

function handleSaveRecipe() {
    const recipeData = getCurrentRecipeData();
    
    // Validate required fields
    if (!recipeData.title.trim()) {
        showErrorMessage('Please enter a recipe title.');
        document.getElementById('recipeTitle').focus();
        return;
    }

    if (recipeData.ingredients.length === 0) {
        showErrorMessage('Please add at least one ingredient.');
        document.getElementById('ingredientInput').focus();
        return;
    }

    if (recipeData.instructions.length === 0) {
        showErrorMessage('Please add at least one instruction.');
        document.getElementById('instructionInput').focus();
        return;
    }

    try {
        saveRecipe(recipeData);
        showSuccessMessage('Recipe saved successfully!');
    } catch (error) {
        console.error('Error saving recipe:', error);
        showErrorMessage('Error saving recipe. Please try again.');
    }
}

function handleDeleteRecipe() {
    if (!appState.currentRecipeId) {
        showErrorMessage('No recipe selected to delete.');
        return;
    }
    
    deleteRecipe(appState.currentRecipeId);
}

// ================================================
// FLOATING ACTION BAR
// ================================================

function updateFloatingActionBar() {
    const deleteBtn = document.getElementById('deleteRecipeBtn');
    if (deleteBtn) {
        deleteBtn.disabled = !appState.currentRecipeId;
    }
}

// ================================================
// EXPORT & IMPORT
// ================================================

function exportRecipePDF(recipeId) {
    if (!recipeId) {
        if (!getCurrentRecipeData().title.trim()) {
            showErrorMessage('No recipe to export. Please create a recipe first.');
            return;
        }
        updatePreview();
    } else {
        const recipe = appState.recipes.find(r => r.id === recipeId);
        if (!recipe) {
            showErrorMessage('Recipe not found.');
            return;
        }
        renderPreview(recipe);
    }

    showInfoMessage('Print dialog will open. Choose "Save as PDF" to export your recipe card.');
    setTimeout(() => {
        window.print();
    }, 1000);
}

function exportRecipeJSON(recipeId) {
    let recipeToExport;

    if (recipeId) {
        recipeToExport = appState.recipes.find(r => r.id === recipeId);
        if (!recipeToExport) {
            showErrorMessage('Recipe not found.');
            return;
        }
    } else {
        const currentData = getCurrentRecipeData();
        if (!currentData.title.trim()) {
            showErrorMessage('No recipe to export. Please create a recipe first.');
            return;
        }
        recipeToExport = { ...createNewRecipe(), ...currentData };
    }

    const dataStr = JSON.stringify(recipeToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `${recipeToExport.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    link.click();
    
    URL.revokeObjectURL(link.href);
    showSuccessMessage('Recipe exported successfully!');
}

function exportAllJSON() {
    if (appState.recipes.length === 0) {
        showErrorMessage('No recipes to export.');
        return;
    }

    const exportData = {
        version: '2.0',
        exported: new Date().toISOString(),
        appName: 'ChefCards',
        totalRecipes: appState.recipes.length,
        recipes: appState.recipes
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `chefcards_collection_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(link.href);
    showSuccessMessage(`Exported ${appState.recipes.length} recipes successfully!`);
}

function handleImportJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/json') {
        showErrorMessage('Please select a valid JSON file.');
        event.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importData = JSON.parse(e.target.result);
            importRecipes(importData);
        } catch (error) {
            console.error('Error parsing JSON:', error);
            showErrorMessage('Invalid JSON file format.');
        }
        event.target.value = '';
    };
    reader.readAsText(file);
}

function importRecipes(data) {
    let recipesToImport = [];

    // Handle different import formats
    if (Array.isArray(data)) {
        recipesToImport = data;
    } else if (data.recipes && Array.isArray(data.recipes)) {
        recipesToImport = data.recipes;
    } else if (data.id && data.title) {
        // Single recipe import
        recipesToImport = [data];
    } else {
        showErrorMessage('Unsupported file format.');
        return;
    }

    if (recipesToImport.length === 0) {
        showErrorMessage('No valid recipes found in the file.');
        return;
    }

    let importedCount = 0;
    const existingTitles = appState.recipes.map(r => r.title.toLowerCase());

    recipesToImport.forEach(recipe => {
        if (validateImportedRecipe(recipe)) {
            // Assign new ID to avoid conflicts
            const newRecipe = {
                ...recipe,
                id: appState.idCounter++,
                createdAt: recipe.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                theme: recipe.theme || appState.currentTheme
            };

            // Handle duplicate titles
            let title = newRecipe.title;
            let counter = 1;
            while (existingTitles.includes(title.toLowerCase())) {
                title = `${newRecipe.title} (${counter})`;
                counter++;
            }
            newRecipe.title = title;
            existingTitles.push(title.toLowerCase());

            appState.recipes.push(newRecipe);
            importedCount++;
        }
    });

    if (importedCount > 0) {
        saveRecipesToStorage();
        renderRecipeList();
        showSuccessMessage(`Successfully imported ${importedCount} recipe(s)!`);
    } else {
        showErrorMessage('No valid recipes could be imported.');
    }
}

function validateImportedRecipe(recipe) {
    return (
        recipe &&
        typeof recipe.title === 'string' &&
        recipe.title.trim().length > 0 &&
        Array.isArray(recipe.ingredients) &&
        Array.isArray(recipe.instructions)
    );
}

function printAllRecipes() {
    if (appState.recipes.length === 0) {
        showErrorMessage('No recipes to print.');
        return;
    }

    // Create a temporary print window with all recipes
    const printWindow = window.open('', '_blank');
    const printDocument = printWindow.document;

    // Build HTML content with proper theme styling
    let htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>ChefCards Recipe Collection</title>
            <link rel="stylesheet" href="style.css">
            <style>
                body { 
                    font-family: 'Inter', sans-serif; 
                    margin: 0; 
                    padding: 0;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                .print-all-recipes .recipe-card { 
                    page-break-after: always !important; 
                    margin-bottom: 0 !important; 
                }
                .print-all-recipes .recipe-card:last-child { 
                    page-break-after: auto !important; 
                }
            </style>
        </head>
        <body class="${document.body.className} print-all-recipes">
    `;

    appState.recipes.forEach((recipe) => {
        // Apply recipe's theme class
        const recipeThemeClass = `theme-${recipe.theme || 'minimal'}`;
        
        htmlContent += `
            <article class="recipe-card ${recipeThemeClass}">
                ${recipe.imageBase64 ? `
                    <div class="recipe-image-container">
                        <img src="${recipe.imageBase64}" alt="${recipe.title}" class="recipe-image">
                    </div>
                ` : ''}
                
                <header class="recipe-header">
                    <h1 class="recipe-title">${escapeHtml(recipe.title)}</h1>
                    <div class="recipe-meta">
                        <div class="meta-item">
                            <span class="icon">⏱️</span>
                            <span class="label">Prep:</span>
                            <span class="value">${recipe.prepTime || 0} min</span>
                        </div>
                        <div class="meta-item">
                            <span class="icon">🔥</span>
                            <span class="label">Cook:</span>
                            <span class="value">${recipe.cookTime || 0} min</span>
                        </div>
                        <div class="meta-item">
                            <span class="icon">👥</span>
                            <span class="label">Serves:</span>
                            <span class="value">${recipe.servings || 0}</span>
                        </div>
                    </div>
                    ${recipe.category || recipe.tags?.length ? `
                        <div class="recipe-category-tags">
                            ${recipe.category ? `<span class="category">${escapeHtml(recipe.category)}</span>` : ''}
                            <div class="tags">
                                ${(recipe.tags || []).map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
                            </div>
                        </div>
                    ` : ''}
                </header>
                
                <div class="recipe-body">
                    <section class="ingredients-section">
                        <h2 class="section-title">
                            <span class="icon">🥘</span>
                            Ingredients
                        </h2>
                        <ul class="ingredients-list">
                            ${(recipe.ingredients || []).map(ingredient => `<li>${escapeHtml(ingredient)}</li>`).join('')}
                        </ul>
                    </section>
                    
                    <section class="instructions-section">
                        <h2 class="section-title">
                            <span class="icon">📋</span>
                            Instructions
                        </h2>
                        <ol class="instructions-list">
                            ${(recipe.instructions || []).map(instruction => `<li>${escapeHtml(instruction)}</li>`).join('')}
                        </ol>
                    </section>
                </div>
                
                <footer class="recipe-footer">
                    <p class="recipe-attribution">Created with ChefCards — by Mohd Ilyas Shaikh</p>
                </footer>
            </article>
        `;
    });

    htmlContent += `
        </body>
        </html>
    `;

    printDocument.write(htmlContent);
    printDocument.close();

    // Wait for content to load, then print
    printWindow.onload = function() {
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
    };

    showSuccessMessage(`Preparing to print ${appState.recipes.length} recipes...`);
}

// ================================================
// UTILITY FUNCTIONS
// ================================================

function hasUnsavedChanges() {
    if (!appState.currentRecipeId) {
        const currentData = getCurrentRecipeData();
        return currentData.title.trim() || 
               currentData.ingredients.length > 0 || 
               currentData.instructions.length > 0;
    }
    
    const savedRecipe = appState.recipes.find(r => r.id === appState.currentRecipeId);
    if (!savedRecipe) return true;
    
    const currentData = getCurrentRecipeData();
    // Simple comparison of key fields
    return (
        currentData.title !== savedRecipe.title ||
        currentData.ingredients.length !== savedRecipe.ingredients.length ||
        currentData.instructions.length !== savedRecipe.instructions.length
    );
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ================================================
// NOTIFICATIONS
// ================================================

function showSuccessMessage(message) {
    showMessage(message, 'success');
}

function showErrorMessage(message) {
    showMessage(message, 'error');
}

function showInfoMessage(message) {
    showMessage(message, 'info');
}

function showMessage(message, type = 'info') {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <span class="toast-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <span class="toast-message">${message}</span>
        </div>
    `;
    
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        color: white;
        font-weight: 500;
        z-index: 10000;
        max-width: 400px;
        word-wrap: break-word;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        ${type === 'success' ? 'background: linear-gradient(135deg, #10b981, #059669);' : ''}
        ${type === 'error' ? 'background: linear-gradient(135deg, #ef4444, #dc2626);' : ''}
        ${type === 'info' ? 'background: linear-gradient(135deg, #3b82f6, #2563eb);' : ''}
    `;

    document.body.appendChild(toast);

    // Auto-remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 4000);

    // Click to dismiss
    toast.addEventListener('click', () => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    });
}

// ================================================
// WINDOW EVENTS
// ================================================

// Warn user before leaving if there are unsaved changes
window.addEventListener('beforeunload', (e) => {
    if (hasUnsavedChanges()) {
        e.preventDefault();
        e.returnValue = '';
        return '';
    }
});

// Save on page visibility change (when user switches tabs)
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
        saveRecipesToStorage();
    }
});

// Handle keyboard navigation for recipe list items
document.addEventListener('keydown', (e) => {
    if (e.target.classList.contains('recipe-item')) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.target.click();
        }
    }
});

console.log('🎉 ChefCards script loaded successfully!');