# Wedding Pro Development - Product Requirements Document

## Overview & Goals

### Project Vision
Wedding Pro is a comprehensive wedding management platform that simplifies the entire wedding planning journey from initial setup through post-event photo sharing. Built with modern web technologies (Vite, React, and Supabase), it provides couples with a seamless, mobile-first experience for managing their special day.

### Primary Goals
- **Simplify Wedding Planning**: Reduce the complexity of managing RSVPs, guest communications, and event logistics
- **Enhance Guest Experience**: Provide intuitive interfaces for guests to RSVP and participate in the celebration
- **Preserve Memories**: Create a secure, organized system for collecting and sharing wedding photos
- **Real-time Updates**: Enable instant communication between couples and guests
- **Data-Driven Insights**: Offer analytics to help couples make informed decisions

### Target Audience
- **Primary Users**: Engaged couples planning their wedding
- **Secondary Users**: Wedding guests, family members, wedding planners
- **Tertiary Users**: Vendors and service providers (future expansion)

## Core Features

### 1. Authentication with OTP (signInWithOtp)

#### Implementation Details
- **Passwordless Authentication**: Email-based OTP system using Supabase Auth
- **6-Digit Verification Codes**: Time-limited tokens (60-minute expiry)
- **Session Management**: JWT-based sessions with automatic refresh
- **Multi-device Support**: Seamless authentication across devices

#### Security Features
- Rate limiting on OTP requests (max 5 per hour)
- Brute force protection
- Secure token generation
- Session timeout after inactivity

### 2. Wedding Management

#### Event Details
- **Basic Information**:
  - Couple names (bride/groom or partner 1/partner 2)
  - Wedding date and time
  - Event type (ceremony, reception, both)
  - Theme/color scheme
  - Estimated guest count

#### Location Management
- **Venue Details**:
  - Primary venue name and address
  - Secondary locations (ceremony vs reception)
  - GPS coordinates for map integration
  - Parking information
  - Accommodation recommendations
  - Transportation options

#### Schedule Management
- **Timeline Builder**:
  - Ceremony start time
  - Cocktail hour
  - Reception timeline
  - Special events (first dance, cake cutting)
  - Vendor arrival times
  - Photo session schedule

### 3. Guest Management & RSVP System

#### RSVP Features
- **Guest Information Collection**:
  - Full name (first and last)
  - Contact details (email, phone)
  - Mailing address (optional)
  - Relationship to couple

#### Dietary & Preferences
- **Allergies Management**:
  - Common allergen checkboxes
  - Free-text field for specific restrictions
  - Severity indicators
  - Alternative meal options

#### Plus-One Management
- **Guest Addition Toggle**:
  - Enable/disable plus-ones per invitation
  - Named plus-ones vs open invitations
  - Child attendance options
  - Maximum guest limit per invitation

#### Entertainment Preferences
- **Song Requests**:
  - Up to 3 song requests per RSVP
  - "Do not play" list option
  - Dance floor participation indicator
  - Special dedications

### 4. Public Wedding Website

#### Shareable URL System
- **Custom URL Generation**:
  - Format: `app.weddingpro.com/[couple-names]-[date]`
  - QR code generation for print materials
  - Short URL option
  - Password protection (optional)

#### Website Sections
- **Homepage**: Welcome message, countdown timer, hero image
- **Our Story**: Couple's journey, proposal story, photo timeline
- **Event Details**: When, where, dress code, weather info
- **RSVP Portal**: Guest authentication and response form
- **Registry**: Links to gift registries (external)
- **Travel & Stay**: Accommodation blocks, local attractions
- **FAQ**: Common questions and answers

### 5. Photo Galleries

#### Day-of Upload Gate
- **Time Window Control**:
  - Automatic activation at specified time
  - Duration setting (e.g., 12 hours from ceremony start)
  - Manual override option
  - Timezone handling

#### Password Protection
- **Security Layers**:
  - Event-specific upload password
  - Optional guest verification
  - Rate limiting on upload attempts
  - Malware scanning

#### Storage System
- **Supabase Bucket Configuration**:
  ```
  wedding-photos/
  ├── {wedding_id}/
  │   ├── uploads/
  │   │   ├── original/
  │   │   ├── compressed/
  │   │   └── thumbnails/
  │   ├── curated/
  │   └── downloads/
  ```

#### Post-Event Album
- **Gallery Features**:
  - Grid and slideshow views
  - Tagging and categorization
  - Face detection grouping (future)
  - Comments and reactions
  - Favorite selections

#### Bulk Operations
- **Download Options**:
  - Individual photo download
  - Album ZIP creation
  - Resolution selection
  - Metadata preservation
  - Share via link

### 6. Communication Tools

#### Announcements
- **Broadcast Messages**:
  - Email notifications to all guests
  - SMS integration (optional)
  - In-app notifications
  - Schedule changes
  - Weather updates

#### Reminders
- **Automated Sequences**:
  - RSVP deadline reminders
  - Event day reminders
  - Photo upload prompts
  - Thank you messages
  - Anniversary reminders

### 7. Analytics Dashboard

#### RSVP Statistics
- **Metrics Tracked**:
  - Response rate
  - Attendance breakdown
  - Dietary requirement summary
  - Plus-one utilization
  - Geographic distribution

#### Upload Analytics
- **Photo Metrics**:
  - Total photos uploaded
  - Unique contributors
  - Upload timeline
  - Popular moments
  - Storage utilization

## Non-Functional / Technical Requirements

### Performance Requirements
- **Page Load Times**:
  - Initial load: < 2 seconds (3G connection)
  - Subsequent navigation: < 500ms
  - Image loading: Progressive with lazy loading
  - API response time: < 300ms (p95)

### Security Requirements
- **Data Protection**:
  - End-to-end encryption for sensitive data
  - GDPR compliance
  - CCPA compliance
  - PCI DSS for payment processing (future)
  - Regular security audits

### Rate Limits
- **API Throttling**:
  - Authentication: 5 requests per minute
  - RSVP submission: 10 per hour per IP
  - Photo uploads: 100 per hour per user
  - General API: 1000 requests per hour

### Accessibility
- **WCAG 2.1 AA Compliance**:
  - Screen reader support
  - Keyboard navigation
  - Color contrast ratios
  - Alternative text for images
  - Captions for videos

## Data Model

### Primary Tables

#### users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE,
  email_verified BOOLEAN DEFAULT FALSE,
  metadata JSONB
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
```

#### weddings
```sql
CREATE TABLE weddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  couple_names VARCHAR(255) NOT NULL,
  wedding_date DATE NOT NULL,
  wedding_time TIME NOT NULL,
  venue_name VARCHAR(255),
  venue_address TEXT,
  venue_coordinates POINT,
  photo_password VARCHAR(255) NOT NULL,
  unique_url VARCHAR(100) UNIQUE NOT NULL,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_weddings_user_id ON weddings(user_id);
CREATE INDEX idx_weddings_unique_url ON weddings(unique_url);
CREATE INDEX idx_weddings_wedding_date ON weddings(wedding_date);
```

#### rsvps
```sql
CREATE TABLE rsvps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  attending BOOLEAN NOT NULL,
  total_guests INTEGER DEFAULT 1,
  dietary_restrictions TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(wedding_id, email)
);

CREATE INDEX idx_rsvps_wedding_id ON rsvps(wedding_id);
CREATE INDEX idx_rsvps_email ON rsvps(email);
CREATE INDEX idx_rsvps_attending ON rsvps(attending);
```

#### guests
```sql
CREATE TABLE guests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rsvp_id UUID REFERENCES rsvps(id) ON DELETE CASCADE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  dietary_restrictions TEXT,
  song_request TEXT,
  is_child BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_guests_rsvp_id ON guests(rsvp_id);
```

#### photos
```sql
CREATE TABLE photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  thumbnail_path TEXT,
  file_size BIGINT,
  mime_type VARCHAR(50),
  uploaded_by VARCHAR(255),
  metadata JSONB,
  is_featured BOOLEAN DEFAULT FALSE,
  view_count INTEGER DEFAULT 0,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_photos_wedding_id ON photos(wedding_id);
CREATE INDEX idx_photos_uploaded_at ON photos(uploaded_at);
CREATE INDEX idx_photos_is_featured ON photos(is_featured);
```

### Storage Layout
```
supabase-storage/
├── wedding-photos/
│   ├── {wedding_id}/
│   │   ├── original/
│   │   │   └── {timestamp}_{random}_{filename}
│   │   ├── optimized/
│   │   │   └── {timestamp}_{random}_{filename}
│   │   └── thumbnails/
│   │       └── {timestamp}_{random}_{filename}
├── wedding-assets/
│   ├── {wedding_id}/
│   │   ├── hero-images/
│   │   ├── gallery/
│   │   └── documents/
└── temp-uploads/
    └── {session_id}/
```

## User Flows

### Signup Flow
```mermaid
1. Landing Page
   ↓
2. Click "Sign Up"
   ↓
3. Enter Email
   ↓
4. Receive OTP Code
   ↓
5. Enter 6-digit OTP
   ↓
6. Account Created
   ↓
7. Redirect to Wedding Setup
   ↓
8. Complete Wedding Details
   ↓
9. Generate Unique URL
   ↓
10. Dashboard Access
```

### Login Flow
```mermaid
1. Landing Page
   ↓
2. Click "Login"
   ↓
3. Enter Email
   ↓
4. Receive OTP Code
   ↓
5. Enter 6-digit OTP
   ↓
6. Session Created
   ↓
7. Redirect to Dashboard
```

### RSVP Flow
```mermaid
1. Receive Wedding URL
   ↓
2. Visit Wedding Page
   ↓
3. View Event Details
   ↓
4. Click "RSVP"
   ↓
5. Enter Personal Info
   ↓
6. Select Attendance
   ↓
7. Add Guests (if allowed)
   ↓
8. Enter Dietary Restrictions
   ↓
9. Add Song Requests
   ↓
10. Submit RSVP
    ↓
11. Receive Confirmation
```

### Photo Upload Flow
```mermaid
1. Visit Wedding URL (post-event)
   ↓
2. Photo Upload UI Displayed
   ↓
3. Enter Photo Password
   ↓
4. Select Photos
   ↓
5. Add Uploader Name (optional)
   ↓
6. Upload Progress
   ↓
7. Processing & Optimization
   ↓
8. Success Confirmation
   ↓
9. Option to Upload More
```

### Album View Flow
```mermaid
1. Navigate to Gallery URL
   ↓
2. Enter Access Password
   ↓
3. View Photo Grid
   ↓
4. Filter/Sort Options
   ↓
5. Click for Lightbox
   ↓
6. Navigate Photos
   ↓
7. Download Individual
   ↓
8. Select Multiple
   ↓
9. Bulk Download ZIP
```

## MVP Acceptance Criteria

### Must Have (MVP)
- ✅ User registration and OTP authentication
- ✅ Wedding creation with basic details
- ✅ Unique URL generation
- ✅ RSVP form with guest management
- ✅ Dietary restrictions and allergies
- ✅ Photo upload with password protection
- ✅ Time-gated photo upload activation
- ✅ Photo gallery with download options
- ✅ Mobile-responsive design
- ✅ Basic email notifications

### Should Have (v1.1)
- [ ] Advanced analytics dashboard
- [ ] Email template customization
- [ ] Multiple event support (rehearsal, reception)
- [ ] Vendor management
- [ ] Budget tracking
- [ ] Seating chart builder

### Could Have (v1.2)
- [ ] Video uploads and streaming
- [ ] Virtual attendance options
- [ ] Gift registry integration
- [ ] Timeline sharing with vendors
- [ ] Guest messaging system

### Out of Scope (Future)
- Native mobile applications
- Payment processing
- Vendor marketplace
- AI-powered planning assistant
- Multi-language support (initially)
- White-label solutions
- Print services integration

## Future Roadmap

### Phase 1: Foundation (Months 1-3) ✅
- Core authentication system
- Basic wedding management
- RSVP functionality
- Photo upload and gallery

### Phase 2: Enhancement (Months 4-6)
- Analytics dashboard
- Communication tools
- Email customization
- Performance optimization
- Security audit

### Phase 3: Expansion (Months 7-9)
- Vendor integration
- Budget management
- Seating arrangements
- Timeline collaboration
- Mobile app development

### Phase 4: Scale (Months 10-12)
- Multi-language support
- White-label offering
- API for third-party integration
- Advanced analytics
- AI recommendations

### Phase 5: Innovation (Year 2)
- Virtual wedding support
- Live streaming capabilities
- AR/VR experiences
- Blockchain guest book
- NFT photo collections