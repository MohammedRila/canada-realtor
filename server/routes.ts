import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { 
  loginSchema, 
  registerSchema, 
  insertPropertySchema,
  insertMessageSchema,
  insertConversationSchema 
} from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware to verify JWT token
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time messaging
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Map<string, WebSocket>();

  wss.on('connection', (ws, req) => {
    let userId: string | null = null;

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'auth') {
          // Authenticate user via JWT
          try {
            const decoded = jwt.verify(message.token, JWT_SECRET) as any;
            userId = decoded.userId;
            if (userId) {
              clients.set(userId, ws);
            }
            ws.send(JSON.stringify({ type: 'auth_success' }));
          } catch (error) {
            ws.send(JSON.stringify({ type: 'auth_error', message: 'Invalid token' }));
          }
        } else if (message.type === 'send_message' && userId) {
          // Create new message
          const newMessage = await storage.createMessage({
            conversationId: message.conversationId,
            senderId: userId,
            content: message.content,
            propertyId: message.propertyId,
          });

          // Get conversation to find recipient
          const conversation = await storage.getConversation(message.conversationId);
          if (conversation) {
            const recipientId = conversation.buyerId === userId ? conversation.sellerId : conversation.buyerId;
            const recipientWs = clients.get(recipientId);
            
            // Send to recipient if online
            if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
              recipientWs.send(JSON.stringify({
                type: 'new_message',
                message: newMessage,
              }));
            }
            
            // Send confirmation back to sender
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({
                type: 'message_sent',
                message: newMessage,
              }));
            }
          }
        }
      } catch (error) {
        console.error('WebSocket error:', error);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
        }
      }
    });

    ws.on('close', () => {
      if (userId) {
        clients.delete(userId);
      }
    });

    ws.on('error', (error) => {
      console.error('WebSocket connection error:', error);
      if (userId) {
        clients.delete(userId);
      }
    });
  });

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists with this email address' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Generate JWT
      const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

      res.status(201).json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName, 
          lastName: user.lastName,
          role: user.role 
        }, 
        token 
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid registration data: ' + error.errors.map((e: any) => e.message).join(', ') });
      }
      res.status(500).json({ message: 'Registration failed. Please try again.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      // Find user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      // Verify password
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      // Generate JWT
      const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName, 
          lastName: user.lastName,
          role: user.role 
        }, 
        token 
      });
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid login data' });
      }
      res.status(500).json({ message: 'Login failed. Please try again.' });
    }
  });

  app.get('/api/auth/me', authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({ 
        id: user.id, 
        email: user.email, 
        firstName: user.firstName, 
        lastName: user.lastName,
        role: user.role 
      });
    } catch (error) {
      console.error('Auth check error:', error);
      res.status(500).json({ message: 'Authentication check failed' });
    }
  });

  // Property routes
  app.get('/api/properties', async (req, res) => {
    try {
      const filters = {
        propertyType: req.query.propertyType as string,
        listingType: req.query.listingType as string,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        bedrooms: req.query.bedrooms ? Number(req.query.bedrooms) : undefined,
        bathrooms: req.query.bathrooms ? Number(req.query.bathrooms) : undefined,
        postalCode: req.query.postalCode as string,
        isApproved: req.query.isApproved !== undefined ? req.query.isApproved === 'true' : true,
      };

      // Remove undefined values
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof typeof filters] === undefined) {
          delete filters[key as keyof typeof filters];
        }
      });

      const properties = await storage.getProperties(filters);
      res.json(properties);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
      res.status(500).json({ message: 'Failed to fetch properties' });
    }
  });

  app.get('/api/properties/:id', async (req, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }
      res.json(property);
    } catch (error) {
      console.error('Failed to fetch property:', error);
      res.status(500).json({ message: 'Failed to fetch property' });
    }
  });

  app.post('/api/properties', authenticateToken, async (req: any, res) => {
    try {
      const propertyData = insertPropertySchema.parse(req.body);
      
      // Add geocoding for lat/lng if address is provided
      // For demo purposes, we'll add mock coordinates for Toronto area
      if (!propertyData.lat || !propertyData.lng) {
        // Mock coordinates for Toronto area based on postal code
        const torontoCoords = {
          lat: 43.6532 + (Math.random() - 0.5) * 0.1,
          lng: -79.3832 + (Math.random() - 0.5) * 0.1
        };
        propertyData.lat = torontoCoords.lat;
        propertyData.lng = torontoCoords.lng;
      }

      const property = await storage.createProperty(propertyData, req.user.userId);
      res.status(201).json(property);
    } catch (error: any) {
      console.error('Failed to create property:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid property data: ' + error.errors.map((e: any) => e.message).join(', ') });
      }
      res.status(500).json({ message: 'Failed to create property listing' });
    }
  });

  app.put('/api/properties/:id', authenticateToken, async (req: any, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }

      // Check if user owns property or is admin
      const user = await storage.getUser(req.user.userId);
      if (property.userId !== req.user.userId && user?.role !== 'admin') {
        return res.status(403).json({ message: 'Unauthorized to modify this property' });
      }

      const updates = insertPropertySchema.partial().parse(req.body);
      const updatedProperty = await storage.updateProperty(req.params.id, updates);
      
      if (!updatedProperty) {
        return res.status(404).json({ message: 'Property not found' });
      }
      
      res.json(updatedProperty);
    } catch (error: any) {
      console.error('Failed to update property:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid property data: ' + error.errors.map((e: any) => e.message).join(', ') });
      }
      res.status(500).json({ message: 'Failed to update property' });
    }
  });

  app.delete('/api/properties/:id', authenticateToken, async (req: any, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }

      // Check if user owns property or is admin
      const user = await storage.getUser(req.user.userId);
      if (property.userId !== req.user.userId && user?.role !== 'admin') {
        return res.status(403).json({ message: 'Unauthorized to delete this property' });
      }

      const deleted = await storage.deleteProperty(req.params.id);
      if (deleted) {
        res.json({ message: 'Property deleted successfully' });
      } else {
        res.status(404).json({ message: 'Property not found' });
      }
    } catch (error) {
      console.error('Failed to delete property:', error);
      res.status(500).json({ message: 'Failed to delete property' });
    }
  });

  // Conversation routes
  app.get('/api/conversations', authenticateToken, async (req: any, res) => {
    try {
      const conversations = await storage.getUserConversations(req.user.userId);
      res.json(conversations);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
      res.status(500).json({ message: 'Failed to fetch conversations' });
    }
  });

  app.post('/api/conversations', authenticateToken, async (req: any, res) => {
    try {
      const { sellerId, propertyId } = req.body;
      
      if (!sellerId || !propertyId) {
        return res.status(400).json({ message: 'Seller ID and Property ID are required' });
      }

      if (sellerId === req.user.userId) {
        return res.status(400).json({ message: 'Cannot start conversation with yourself' });
      }
      
      // Check if conversation already exists
      const existing = await storage.findConversation(req.user.userId, sellerId, propertyId);
      if (existing) {
        return res.json(existing);
      }

      const conversationData = insertConversationSchema.parse({
        buyerId: req.user.userId,
        sellerId,
        propertyId,
      });
      
      const conversation = await storage.createConversation(conversationData);
      res.status(201).json(conversation);
    } catch (error: any) {
      console.error('Failed to create conversation:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid conversation data' });
      }
      res.status(500).json({ message: 'Failed to create conversation' });
    }
  });

  // Message routes
  app.get('/api/conversations/:id/messages', authenticateToken, async (req: any, res) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: 'Conversation not found' });
      }

      // Check if user is part of conversation
      if (conversation.buyerId !== req.user.userId && conversation.sellerId !== req.user.userId) {
        return res.status(403).json({ message: 'Unauthorized to access this conversation' });
      }

      const messages = await storage.getConversationMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      res.status(500).json({ message: 'Failed to fetch messages' });
    }
  });

  app.post('/api/conversations/:id/messages', authenticateToken, async (req: any, res) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: 'Conversation not found' });
      }

      // Check if user is part of conversation
      if (conversation.buyerId !== req.user.userId && conversation.sellerId !== req.user.userId) {
        return res.status(403).json({ message: 'Unauthorized to send messages in this conversation' });
      }

      const { content } = req.body;
      if (!content || content.trim().length === 0) {
        return res.status(400).json({ message: 'Message content is required' });
      }

      const messageData = insertMessageSchema.parse({
        conversationId: req.params.id,
        senderId: req.user.userId,
        content: content.trim(),
        propertyId: conversation.propertyId,
      });

      const message = await storage.createMessage(messageData);
      res.status(201).json(message);
    } catch (error: any) {
      console.error('Failed to create message:', error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid message data' });
      }
      res.status(500).json({ message: 'Failed to send message' });
    }
  });

  // Price analysis routes
  app.get('/api/analysis/:postalCode/:propertyType', async (req, res) => {
    try {
      const { postalCode, propertyType } = req.params;
      
      if (!postalCode || !propertyType) {
        return res.status(400).json({ message: 'Postal code and property type are required' });
      }
      
      // Try to get cached analysis first
      let analysis = await storage.getPriceAnalysis(postalCode, propertyType);
      
      // If not cached, calculate it
      if (!analysis) {
        analysis = await storage.calculatePriceAnalysis(postalCode, propertyType);
      }
      
      res.json(analysis);
    } catch (error) {
      console.error('Failed to generate price analysis:', error);
      res.status(500).json({ message: 'Failed to generate price analysis' });
    }
  });

  // Admin routes
  app.get('/api/admin/properties', authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const properties = await storage.getProperties({ isApproved: false });
      res.json(properties);
    } catch (error) {
      console.error('Failed to fetch pending properties:', error);
      res.status(500).json({ message: 'Failed to fetch pending properties' });
    }
  });

  app.put('/api/admin/properties/:id/approve', authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const property = await storage.updateProperty(req.params.id, { isApproved: true });
      if (property) {
        res.json(property);
      } else {
        res.status(404).json({ message: 'Property not found' });
      }
    } catch (error) {
      console.error('Failed to approve property:', error);
      res.status(500).json({ message: 'Failed to approve property' });
    }
  });

  app.get('/api/admin/stats', authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const allProperties = await storage.getProperties({});
      const pendingProperties = await storage.getProperties({ isApproved: false });
      
      // Get unique user count from properties
      const uniqueUserIds = new Set(allProperties.map(p => p.userId));
      
      const stats = {
        totalListings: allProperties.length,
        activeUsers: uniqueUserIds.size,
        pendingApproval: pendingProperties.length,
        reportedListings: 0, // Not implemented yet
      };

      res.json(stats);
    } catch (error) {
      console.error('Failed to fetch admin stats:', error);
      res.status(500).json({ message: 'Failed to fetch admin statistics' });
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development'
    });
  });

  return httpServer;
}
