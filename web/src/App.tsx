import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { VillagesPage } from './pages/VillagesPage';
import { FamiliesPage } from './pages/FamiliesPage';
import { FamilyDetailsPage } from './pages/FamilyDetailsPage';
import { MemberProfilePage } from './pages/MemberProfilePage';
import { FamilyTreePage } from './pages/FamilyTreePage';
import { MatrimonialPage } from './pages/MatrimonialPage';
import { EducationCareerPage } from './pages/EducationCareerPage';
import { BusinessDirectoryPage } from './pages/BusinessDirectoryPage';
import { BloodDonorsPage } from './pages/BloodDonorsPage';
import { NewsPage } from './pages/NewsPage';
import { EventsPage } from './pages/EventsPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { MyFamilyPage } from './pages/MyFamilyPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/villages" element={<VillagesPage />} />
          <Route path="/families" element={<FamiliesPage />} />
          <Route path="/families/:familyId" element={<FamilyDetailsPage />} />
          <Route path="/members/:memberId" element={<MemberProfilePage />} />
          <Route path="/family-tree" element={<FamilyTreePage />} />
          <Route path="/matrimonial" element={<MatrimonialPage />} />
          <Route path="/education" element={<EducationCareerPage />} />
          <Route path="/businesses" element={<BusinessDirectoryPage />} />
          <Route path="/blood-donors" element={<BloodDonorsPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/my-family" element={<MyFamilyPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
