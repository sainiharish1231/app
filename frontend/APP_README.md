# Party Manager Mobile App 🎉

A beautiful mobile application for managing business parties, orders, and transactions built with **Expo**, **React Native**, and **SQLite**.

## Features ✨

### 1. Party Management
- **Create parties** with comprehensive details:
  - Business name
  - Mobile number
  - Email address
  - Physical address
  - GST Number
  - PAN Number
  - Opening balance
  - Party type (Customer/Supplier/Both)
  - Balance type (Credit/Debit)
- **View all parties** in a searchable list
- **Search parties** by name or mobile number
- **Track current balance** for each party

### 2. Party Detail View (3 Tabs)
Each party has a dedicated detail page with three tabs:

#### Tab 1: Orders
- View all purchase and sale orders
- Create new orders with multiple items
- Track order status (Pending/In Progress/Completed)
- **Start orders** - automatically creates material transaction
- **Complete orders** - automatically creates financial transaction and updates party balance

#### Tab 2: Material Transactions
- View all material movements
- Linked to purchase orders
- Track items received/sent
- Automatic creation when order starts

#### Tab 3: Financial Transactions
- View all financial activities
- Linked to completed orders
- Track payments and receipts
- Automatic balance updates

### 3. Order Management
- **Two order types**: Purchase Orders & Sale Orders
- **Multiple items per order** with:
  - Item name
  - Quantity
  - Price per unit
  - Auto-calculated amount
- **Order status workflow**:
  - Pending → In Progress → Completed
  - Material transaction created when started
  - Financial transaction created when completed
  - Party balance automatically updated

## Technology Stack 🛠️

- **Frontend**: Expo + React Native
- **Database**: SQLite (on-device local storage)
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Hooks
- **UI Components**: React Native core components
- **Icons**: Expo Vector Icons
- **Date Handling**: date-fns

## App Structure 📁

```
frontend/
├── app/                      # Screens (Expo Router)
│   ├── _layout.tsx          # Root layout with navigation
│   ├── index.tsx            # Party list screen
│   ├── add-party.tsx        # Create party form
│   ├── party-detail.tsx     # Party detail with tabs
│   └── add-order.tsx        # Create order form
├── services/                # Business logic
│   ├── database.web.ts      # Web database (in-memory)
│   ├── database.native.ts   # Native database (SQLite)
│   ├── partyService.ts      # Party CRUD operations
│   └── orderService.ts      # Order & transaction operations
├── types/                   # TypeScript definitions
│   └── index.ts
└── assets/                  # Images and fonts
```

## Database Schema 🗄️

### Tables:
1. **parties** - Stores party information
2. **orders** - Stores purchase/sale orders
3. **order_items** - Stores items in each order
4. **material_transactions** - Tracks material movements
5. **financial_transactions** - Tracks financial activities

## Design System 🎨

### Theme
- **Primary Color**: Purple (#7e22ce, #9333ea)
- **Success**: Green (#16a34a)
- **Error**: Red (#dc2626)
- **Warning**: Orange (#ea580c)

### UI Components
- **Cards**: Rounded corners with subtle shadows
- **Buttons**: Rounded with proper touch targets
- **FAB**: Floating action button for primary actions
- **Tabs**: Segmented control style
- **Status Badges**: Color-coded for order status

## How to Run 🚀

### Prerequisites
- Node.js installed
- Expo Go app on your mobile device (iOS/Android)

### Installation
```bash
cd /app/frontend
yarn install
yarn start
```

### Testing on Device
1. **Scan QR code** with Expo Go app
2. **Or use web preview** (limited - SQLite works only on native devices)

## User Flows 👥

### Creating a Party
1. Tap the + button on home screen
2. Fill in party details
3. Select party type and balance type
4. Tap "Create Party"

### Creating an Order
1. Open a party detail page
2. Tap the + button on Orders tab
3. Select order type (Purchase/Sale)
4. Select status (Pending/In Progress)
5. Add items with quantity and price
6. Review total amount
7. Tap "Create Order"

### Order Workflow
1. **Pending Order**: Created but not started
2. **Start Order** → Creates material transaction
3. **Complete Order** → Creates financial transaction + updates balance

## Key Features Implementation 💡

### Automatic Transaction Creation
- **Material Transaction**: Auto-created when order status = "In Progress"
- **Financial Transaction**: Auto-created when order status = "Completed"

### Balance Management
- **Sale Orders**: Add to party balance when completed
- **Purchase Orders**: Subtract from party balance when completed
- **Real-time updates**: Balance visible on all screens

### Platform Compatibility
- **Native (iOS/Android)**: Uses SQLite for persistent storage
- **Web Preview**: Uses in-memory storage (for testing UI only)

## Color Codes 🎨

- Header: `#7e22ce`
- Primary: `#9333ea`
- Light Purple: `#f3e8ff`
- Background: `#f5f5f5`
- Text Dark: `#333`
- Text Light: `#666`
- Success: `#16a34a`
- Error: `#dc2626`
- Warning: `#ea580c`

## Future Enhancements 🔮

- Payment tracking with multiple payment methods
- Party statements and reports
- Export to PDF
- Backup and restore data
- Multi-currency support
- Inventory management
- SMS/Email notifications

## Notes 📝

- **SQLite Storage**: All data is stored locally on the device
- **No backend required**: Fully offline capable
- **Responsive Design**: Works on phones and tablets
- **Touch Optimized**: All touch targets are 44px minimum
- **Safe Area**: Handles notches and status bars correctly

## Credits 🙏

Built with ❤️ using:
- Expo
- React Native
- SQLite
- TypeScript
- date-fns

---

**Happy Managing! 🎉**
