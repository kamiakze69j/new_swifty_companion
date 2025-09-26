import React, { createContext, useContext, useState } from 'react';

type UserProfile = {
    id: string | null;
    login: string | null;
    email: string | null;
    fullName: string | null;
    level: number | null;
    phone: string | null;
    wallet: number | null;
    correctionPoints: number | null;
    location: string | null;
    imageUrl: string | null;
};

type Skill = { name: string; level: number };
type Project = {
  status: string; name: string; validated: boolean; finalMark: number | null 
};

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
    setUserData: () => {},
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [skills, setSkills] = useState<Skill[] | null>(null);
    const [projects, setProjects] = useState<Project[] | null>(null);

    const setUserData = (apiData: any) => {
        if (!apiData) {
            setUser(null);
            setSkills(null);
            setProjects(null);
            return;
        }

        const mainCursus = apiData.cursus_users.find((c: any) => c.cursus.slug === '42cursus');

        setUser({
            id: apiData.id,
            login: apiData.login,
            email: apiData.email,
            fullName: apiData.usual_full_name,
            level: mainCursus ? mainCursus.level : null,
            phone: apiData.phone,
            wallet: apiData.wallet,
            correctionPoints: apiData.correction_point,
            location: apiData.location,
            imageUrl: apiData.image?.link,
        });
        
        setSkills(mainCursus?.skills || []);

        const mappedProjects = apiData.projects_users.map((p: any) => ({
            name: p.project.name,
            validated: p['validated?'], // Accessing key with special characters
            finalMark: p.final_mark,
            status: p.status,
        }));
        setProjects(mappedProjects);
    };

    const value = { user, skills, projects, setUserData };

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => useContext(UserContext);