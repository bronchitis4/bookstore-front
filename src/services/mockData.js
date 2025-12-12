// Mock база даних
const MOCK_USERS = [
  {
    id: '1',
    email: 'customer@test.com',
    password: 'password',
    name: 'Іван Покупець',
    role: 'customer',
  },
  {
    id: '2',
    email: 'manager@test.com',
    password: 'password',
    name: 'Марія Менеджер',
    role: 'manager',
  },
  {
    id: '3',
    email: 'admin@test.com',
    password: 'password',
    name: 'Олег Адміністратор',
    role: 'admin',
  },
];

const MOCK_BOOKS = [
  {
    id: '1',
    title: 'Тіні забутих предків',
    author: 'Михайло Коцюбинський',
    description: 'Класична новела українського письменника про трагічне кохання Івана та Марічки в Карпатах.',
    price: 12.99,
    category: 'fiction',
    genre: 'drama',
    language: 'Ukrainian',
    stock: 15,
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    publishedYear: 1911,
    isbn: '978-966-03-3456-1',
  },
  {
    id: '2',
    title: 'Кобзар',
    author: 'Тарас Шевченко',
    description: 'Збірка поезій великого українського поета, що стала символом національної ідентичності.',
    price: 15.99,
    category: 'fiction',
    genre: 'poetry',
    language: 'Ukrainian',
    stock: 25,
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
    publishedYear: 1840,
    isbn: '978-966-03-4567-2',
  },
  {
    id: '3',
    title: 'Чорна рада',
    author: 'Пантелеймон Куліш',
    description: 'Історичний роман про козацьку добу та боротьбу за владу в Україні XVII століття.',
    price: 18.99,
    category: 'history',
    genre: 'classic',
    language: 'Ukrainian',
    stock: 10,
    coverImage: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=400',
    publishedYear: 1857,
    isbn: '978-966-03-5678-3',
  },
  {
    id: '4',
    title: 'Лісова пісня',
    author: 'Леся Українка',
    description: 'Драма-феєрія про кохання лісової мавки Мавки та простого хлопця Лукаша.',
    price: 14.99,
    category: 'fiction',
    genre: 'fantasy',
    language: 'Ukrainian',
    stock: 20,
    coverImage: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?w=400',
    publishedYear: 1911,
    isbn: '978-966-03-6789-4',
  },
  {
    id: '5',
    title: 'Енеїда',
    author: 'Іван Котляревський',
    description: 'Перший твір новою українською мовою - бурлескно-травестійна поема на основі "Енеїди" Вергілія.',
    price: 16.99,
    category: 'fiction',
    genre: 'classic',
    language: 'Ukrainian',
    stock: 12,
    coverImage: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400',
    publishedYear: 1798,
    isbn: '978-966-03-7890-5',
  },
  {
    id: '6',
    title: 'Захар Беркут',
    author: 'Іван Франко',
    description: 'Історична повість про боротьбу карпатських горян проти монголо-татарської навали.',
    price: 17.99,
    category: 'history',
    genre: 'adventure',
    language: 'Ukrainian',
    stock: 8,
    coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400',
    publishedYear: 1883,
    isbn: '978-966-03-8901-6',
  },
  {
    id: '7',
    title: 'Intermezzo',
    author: 'Михайло Коцюбинський',
    description: 'Психологічна новела про внутрішні переживання та пошуки сенсу життя.',
    price: 13.99,
    category: 'fiction',
    stock: 18,
    coverImage: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400',
    publishedYear: 1908,
    isbn: '978-966-03-9012-7',
  },
  {
    id: '8',
    title: 'Маруся Чурай',
    author: 'Ліна Костенко',
    description: 'Історичний роман у віршах про легендарну українську співачку та поетесу XVII століття.',
    price: 19.99,
    category: 'fiction',
    stock: 14,
    coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400',
    publishedYear: 1979,
    isbn: '978-966-03-0123-8',
  },
];

let mockOrders = [
  {
    id: '1',
    userId: '1',
    items: [
      {
        bookId: '1',
        title: 'Тіні забутих предків',
        author: 'Михайло Коцюбинський',
        price: 12.99,
        quantity: 2,
        coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
      },
    ],
    totalPrice: 25.98,
    status: 'new',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    userId: '1',
    items: [
      {
        bookId: '2',
        title: 'Кобзар',
        author: 'Тарас Шевченко',
        price: 15.99,
        quantity: 1,
        coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
      },
    ],
    totalPrice: 15.99,
    status: 'processing',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
let orderIdCounter = 3;

export const mockData = {
  users: MOCK_USERS,
  books: [...MOCK_BOOKS],
  orders: mockOrders,
};

// Helper функції
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

const generateToken = (user) => {
  return `mock-token-${user.id}-${Date.now()}`;
};

// Auth Service Mock
export const authServiceMock = {
  login: async (credentials) => {
    await delay();
    const user = MOCK_USERS.find(
      u => u.email === credentials.email && u.password === credentials.password
    );
    
    if (!user) {
      throw new Error('Невірний email або пароль');
    }

    const token = generateToken(user);
    const { password, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      token,
    };
  },

  register: async (data) => {
    await delay();
    
    const existingUser = MOCK_USERS.find(u => u.email === data.email);
    if (existingUser) {
      throw new Error('Користувач з таким email вже існує');
    }

    const newUser = {
      id: String(MOCK_USERS.length + 1),
      email: data.email,
      name: data.name,
      role: 'customer',
    };

    MOCK_USERS.push({ ...newUser, password: data.password });
    const token = generateToken(newUser);

    return {
      user: newUser,
      token,
    };
  },

  getCurrentUser: async () => {
    await delay();
    const userStr = localStorage.getItem('user');
    if (!userStr) throw new Error('Not authenticated');
    return JSON.parse(userStr);
  },
};

// Book Service Mock
export const bookServiceMock = {
  getBooks: async (params = {}) => {
    await delay();
    let books = [...mockData.books];

    // Фільтрація по пошуку
    if (params.search) {
      const search = params.search.toLowerCase();
      books = books.filter(
        b => b.title.toLowerCase().includes(search) || 
             b.author.toLowerCase().includes(search)
      );
    }

    // Фільтр по категорії
    if (params.category) {
      books = books.filter(b => b.category === params.category);
    }

    // Фільтр по жанру
    if (params.genre) {
      books = books.filter(b => b.genre === params.genre);
    }

    // Фільтр по мові
    if (params.language) {
      books = books.filter(b => b.language === params.language);
    }

    // Фільтр по ціні
    if (params.minPrice) {
      books = books.filter(b => b.price >= params.minPrice);
    }
    if (params.maxPrice) {
      books = books.filter(b => b.price <= params.maxPrice);
    }

    // Фільтр по року видання
    if (params.minYear) {
      books = books.filter(b => b.publishedYear >= params.minYear);
    }
    if (params.maxYear) {
      books = books.filter(b => b.publishedYear <= params.maxYear);
    }

    // Сортування
    if (params.sort) {
      books.sort((a, b) => {
        const order = params.order === 'desc' ? -1 : 1;
        if (params.sort === 'price') {
          return (a.price - b.price) * order;
        }
        if (params.sort === 'title') {
          return a.title.localeCompare(b.title) * order;
        }
        if (params.sort === 'publishedYear') {
          return (a.publishedYear - b.publishedYear) * order;
        }
        if (params.sort === 'author') {
          return a.author.localeCompare(b.author) * order;
        }
        return 0;
      });
    }

    return {
      items: books,
      total: books.length,
    };
  },

  getBookById: async (id) => {
    await delay();
    const book = mockData.books.find(b => b.id === id);
    if (!book) throw new Error('Книга не знайдена');
    return book;
  },

  createBook: async (bookData) => {
    await delay();
    const newBook = {
      ...bookData,
      id: String(mockData.books.length + 1),
    };
    mockData.books.push(newBook);
    return newBook;
  },

  updateBook: async (id, bookData) => {
    await delay();
    const index = mockData.books.findIndex(b => b.id === id);
    if (index === -1) throw new Error('Книга не знайдена');
    
    mockData.books[index] = { ...mockData.books[index], ...bookData };
    return mockData.books[index];
  },

  deleteBook: async (id) => {
    await delay();
    const index = mockData.books.findIndex(b => b.id === id);
    if (index === -1) throw new Error('Книга не знайдена');
    
    mockData.books.splice(index, 1);
    return { success: true };
  },

  searchBooks: async (query, params = {}) => {
    return bookServiceMock.getBooks({ ...params, search: query });
  },
};

// Order Service Mock
export const orderServiceMock = {
  createOrder: async (orderData) => {
    await delay();
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    const newOrder = {
      id: String(orderIdCounter++),
      userId: user?.id || 'guest',
      items: orderData.items,
      totalPrice: orderData.totalPrice,
      status: 'new',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockData.orders.push(newOrder);
    return newOrder;
  },

  getOrders: async (params = {}) => {
    await delay();
    let orders = [...mockData.orders];

    if (params.status && params.status !== 'all') {
      orders = orders.filter(o => o.status === params.status);
    }

    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return {
      items: orders,
      total: orders.length,
    };
  },

  getOrderById: async (id) => {
    await delay();
    const order = mockData.orders.find(o => o.id === id);
    if (!order) throw new Error('Замовлення не знайдено');
    return order;
  },

  updateOrderStatus: async (id, status) => {
    await delay();
    const order = mockData.orders.find(o => o.id === id);
    if (!order) throw new Error('Замовлення не знайдено');
    
    order.status = status;
    order.updatedAt = new Date().toISOString();
    return order;
  },

  cancelOrder: async (id) => {
    await delay();
    const order = mockData.orders.find(o => o.id === id);
    if (!order) throw new Error('Замовлення не знайдено');
    
    if (order.status === 'completed') {
      throw new Error('Не можна скасувати виконане замовлення');
    }
    
    order.status = 'cancelled';
    order.updatedAt = new Date().toISOString();
    return order;
  },

  deleteOrder: async (id) => {
    await delay();
    const index = mockData.orders.findIndex(o => o.id === id);
    if (index === -1) throw new Error('Замовлення не знайдено');
    
    mockData.orders.splice(index, 1);
    return { success: true };
  },

  getUserOrders: async (userId, params = {}) => {
    await delay();
    const orders = mockData.orders
      .filter(o => o.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return {
      items: orders,
      total: orders.length,
    };
  },
};

// User Service Mock
export const userServiceMock = {
  getProfile: async () => {
    await delay();
    const userStr = localStorage.getItem('user');
    if (!userStr) throw new Error('Not authenticated');
    return JSON.parse(userStr);
  },

  updateProfile: async (userData) => {
    await delay();
    const userStr = localStorage.getItem('user');
    if (!userStr) throw new Error('Not authenticated');
    
    const user = JSON.parse(userStr);
    const updatedUser = { ...user, ...userData };
    
    return updatedUser;
  },

  getAllUsers: async (params = {}) => {
    await delay();
    return {
      items: MOCK_USERS.map(({ password, ...user }) => user),
      total: MOCK_USERS.length,
    };
  },

  getUserById: async (id) => {
    await delay();
    const user = MOCK_USERS.find(u => u.id === id);
    if (!user) throw new Error('Користувача не знайдено');
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },
};
