import React, { createContext, useContext, useState } from 'react';

// Define the shape of your data for clarity
type UserProfile = {
    id: string | null;
    login: string | null;
    // ... add all other user fields
};
type Skill = { name: string; level: number };
type Project = { name: string; validated: boolean; finalMark: number | null };

// Define the shape of the context value
interface UserContextType {
    user: UserProfile | null;
    skills: Skill[] | null;
    projects: Project[] | null;
    setUserData: (data: any) => void; 
}

const UserContext = createContext<UserContextType>({
    user: null,
    skills: null,
    projects: null,
    setUserData: () => {}, // Default empty function
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [skills, setSkills] = useState<Skill[] | null>(null);
    const [projects, setProjects] = useState<Project[] | null>(null);

    const setUserData = (apiData: any) => {
        const mainCursus = apiData.cursus_users.find((c: any) => c.cursus.slug === '42cursus');
        
        setUser({
            id: apiData.id,
            login: apiData.login,
            // ... map other fields
        });
        setSkills(mainCursus?.skills || []);
        setProjects(apiData.projects_users || []);
    };
    
    const value = { user, skills, projects, setUserData };

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => useContext(UserContext);