# Product Requirements Document - EventInvite Pro

## Executive Summary

EventInvite Pro is a modern wedding planning application that simplifies RSVP management, photo sharing, and guest interactions through a seamless digital experience. Built with React and powered by Supabase, it provides couples with a comprehensive platform to manage their special day.

## Core Features

### 1. Authentication System
- **OTP-based authentication** using Supabase's `signInWithOtp` method
- No traditional passwords - purely email-based verification
- 6-digit verification codes sent via email
- Secure session management with JWT tokens
- Protected routes for authenticated users only

### 2. Landing Page & User Onboarding
- **Hero section** with clear value proposition
- **Sign Up CTA** prominently displayed below hero text
- **Login button** in upper-right corner for returning users
- **Feature cards** highlighting key benefits:
  - Easy Planning
  - RSVP Management
  - Photo Collection
- **Wedding URL entry** for guests with existing invitations

### 3. Wedding Creation & Management
- **Wedding details form** including:
  - Couple names
  - Wedding date and time
  - Venue information
  - Photo upload password
- **Unique URL generation** for each wedding
- **Automated sharing** capabilities

### 4. RSVP System
- **Primary guest information**:
  - First and last name
  - Email address
  - Phone number
  - Attendance confirmation
- **Additional guest management**:
  - Dynamic guest addition/removal
  - Individual guest details capture
- **Special requirements**:
  - Dietary restrictions/allergies per guest
  - Song requests for reception
- **Real-time submission** with confirmation message

### 5. Photo Upload Flow
- **Time-gated activation**:
  - Automatically activates post-wedding date/time
  - Pre-event shows RSVP form
  - Post-event shows photo upload interface
- **Password protection**:
  - Requires photo password set during wedding creation
  - One-time authentication per session
- **Upload capabilities**:
  - Support for multiple image formats (JPEG, PNG, GIF, WebP)
  - Optional uploader name attribution
  - Progress indicators during upload
  - Success confirmations
- **Storage**:
  - Supabase Storage bucket integration
  - Automatic file naming and organization
  - 10MB file size limit per photo

### 6. Photo Album & Gallery
- **Post-event photo viewing**:
  - Grid layout with thumbnails
  - Lightbox for full-size viewing
  - Uploader attribution display
- **Download options**:
  - Individual photo download
  - Bulk download all photos
  - High-resolution original files
- **Access control**:
  - Password-protected for couples
  - Shareable gallery links

## User Flows

### Sign-Up Flow
```
Landing Page → Click "Sign Up" → /signup page
→ Enter email → Submit
→ Receive OTP via email
→ Enter 6-digit code → Verify
→ Redirect to /create (wedding creation)
```

### Login Flow
```
Landing Page → Click "Login" → /login page
→ Enter email → Submit
→ Receive OTP via email
→ Enter 6-digit code → Verify
→ Redirect to /create or last visited page
```

### RSVP Submission Flow
```
Receive wedding URL → Navigate to /wedding/{uniqueUrl}
→ View wedding details
→ Fill RSVP form:
  - Enter personal information
  - Select attendance status
  - Add additional guests (optional)
  - Add dietary restrictions (optional)
  - Add song requests (optional)
→ Submit RSVP
→ Receive confirmation message
```

### Photo Upload Flow
```
Visit wedding URL post-event → /wedding/{uniqueUrl}
→ Photo upload interface displayed
→ Enter photo password → Authenticate
→ Enter name (optional)
→ Select/drag photos → Upload
→ View success confirmation
→ Option to upload more
```

### Photo Album Viewing Flow
```
Navigate to /wedding/{uniqueUrl}/gallery
→ Enter photo password → Authenticate
→ View photo grid
→ Click photo for lightbox view
→ Download individual or all photos
```

## Technical Specifications

### Frontend Tech Stack
- **Framework**: React 18.x
- **Build Tool**: Vite 5.x
- **Routing**: React Router DOM v6
- **Styling**: Custom CSS with modern design system
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **State Management**: React Context API

### Backend & Infrastructure
- **Authentication**: Supabase Auth with OTP
- **Database**: Supabase PostgreSQL
  - Tables: weddings, rsvps, guests, photos
  - Row Level Security (RLS) policies
  - Real-time subscriptions capable
- **File Storage**: Supabase Storage
  - Bucket: wedding-photos
  - Public access for authenticated requests
  - CDN-backed delivery
- **API**: Supabase auto-generated REST API
- **Client SDK**: @supabase/supabase-js

### Database Schema
```sql
weddings
- id (UUID, PK)
- couple_names (VARCHAR)
- wedding_date (DATE)
- wedding_time (TIME)
- venue (VARCHAR)
- photo_password (VARCHAR)
- unique_url (VARCHAR, UNIQUE)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

rsvps
- id (UUID, PK)
- wedding_id (UUID, FK)
- primary_guest_first_name (VARCHAR)
- primary_guest_last_name (VARCHAR)
- email (VARCHAR)
- phone (VARCHAR)
- attending (BOOLEAN)
- total_guests (INTEGER)
- created_at (TIMESTAMP)

guests
- id (UUID, PK)
- rsvp_id (UUID, FK)
- first_name (VARCHAR)
- last_name (VARCHAR)
- dietary_restrictions (TEXT)
- song_request (TEXT)
- created_at (TIMESTAMP)

photos
- id (UUID, PK)
- wedding_id (UUID, FK)
- file_path (TEXT)
- uploaded_by (VARCHAR)
- uploaded_at (TIMESTAMP)
```

### Hosting Considerations
- **Frontend Hosting Options**:
  - Vercel (recommended for React apps)
  - Netlify
  - Cloudflare Pages
- **Environment Variables**:
  - VITE_SUPABASE_URL
  - VITE_SUPABASE_ANON_KEY
- **Domain & SSL**: 
  - Custom domain support
  - Automatic SSL certificates
- **CDN**: Leveraging Supabase's built-in CDN for assets

## Success Criteria for MVP

### Functional Requirements
- ✅ Users can sign up and log in using email OTP
- ✅ Couples can create a wedding page with all required details
- ✅ Unique URLs are generated and functional
- ✅ Guests can submit RSVPs with additional guest information
- ✅ Photo upload activates only after wedding date/time
- ✅ Password protection works for photo uploads
- ✅ Photos are successfully stored in Supabase
- ✅ Photo gallery displays all uploaded images
- ✅ Bulk download functionality works

### Performance Metrics
- Page load time < 3 seconds on 3G connection
- Photo upload success rate > 95%
- Zero data loss for RSVPs
- Support for up to 500 photos per wedding
- Concurrent user support: 100+ guests

### User Experience Goals
- Mobile-responsive design on all pages
- Intuitive navigation without documentation
- Clear error messages and recovery paths
- Visual feedback for all user actions
- Accessibility compliance (WCAG 2.1 AA)

### Security Requirements
- All passwords hashed and salted
- RLS policies enforced on all tables
- HTTPS only communication
- Rate limiting on authentication endpoints
- Input validation and sanitization

### Launch Readiness Checklist
- [ ] All core features implemented and tested
- [ ] Database migrations stable
- [ ] Environment variables configured
- [ ] Custom domain configured
- [ ] Email templates customized
- [ ] Load testing completed
- [ ] Security audit passed
- [ ] Documentation complete
- [ ] Backup strategy in place
- [ ] Monitoring and alerting configured

## Future Enhancements (Post-MVP)
- Multi-language support
- Email notifications for RSVPs
- Guest list management dashboard
- Seating chart builder
- Gift registry integration
- Video message collection
- Live streaming capabilities
- Analytics dashboard for couples
- Mobile app versions (iOS/Android)
- Integration with calendar applications