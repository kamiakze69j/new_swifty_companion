import { useUser } from '@/context/UserContext';
import { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';

export default function InfoScreen() {
  const { user, skills, projects } = useUser();
  const [selectedTab, setSelectedTab] = useState<'skills' | 'projects'>('skills');

  const handleTabChange = (tab: 'skills' | 'projects') => {
    setSelectedTab(tab);
  }

  return (
    <View style={{ padding: 10 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
        Student Info
      </Text>

        { user ? (
          <View>
            <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center' }}>
              {user.login} - ₳{user.wallet} - {user.correctionPoints} CP
            </Text>
            <Text style={{ fontSize: 14, textAlign: 'center' }}>{user.email}</Text>
            
            <View style={{ marginVertical: 10 }}>
              <View style={{ height: 24, backgroundColor: 'lightgray', borderRadius: 5, width: '100%' }}>
                <View style={{
                  height: 24,
                  width: `${(user.level ? user.level % 1 * 100 : 0).toFixed(0)}%`,
                  backgroundColor: 'lightblue',
                  borderRadius: 5
                }} />
                <Text style={{ color: 'black', textAlign: 'center', fontSize: 16, fontWeight: 'bold', position: 'absolute', top: 0, left: 0, right: 0 }}>
                  {user.level !== null ? 'Level ' + Math.floor(user.level) + ' - ' + String(Math.floor(user.level % 1 * 100)).padStart(2, '0') + '%' : 'N/A'}
                </Text>
              </View>
            </View>

            <View style={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginVertical: 20 }}>
              <Image
                source={{ uri: user.imageUrl || 'https://via.placeholder.com/150' }}
                style={{ width: 150, height: 150, borderRadius: 75, alignSelf: 'center' }}
              />
              <View style={{ display: 'flex', flexDirection: 'column', marginRight: 20, justifyContent: 'center' }}>
                <Text style={{ fontSize: 18, marginBottom: 10 }}>{user.fullName}</Text>
                <Text style={{ fontSize: 18, marginBottom: 10 }}>Phone: {user.phone}</Text>
                <Text style={{ fontSize: 18, marginBottom: 10 }}>Location: {user.location ?? 'unknown'}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: 10, borderRadius: 5 }}>
              <Pressable
                style={{ backgroundColor: selectedTab === 'skills' ? 'blue' : 'gray' }}
              onPress={() => handleTabChange('skills')}
              >
                <Text style={{ color: 'white', padding: 10 }}>
                  Skills
                </Text>
              </Pressable>
              <Pressable
                style={{ backgroundColor: selectedTab === 'projects' ? 'blue' : 'gray' }}
                onPress={() => handleTabChange('projects')}
              >
                <Text style={{ color: 'white', padding: 10 }}>
                  Projects
                </Text>
                </Pressable>
            </View>

            { selectedTab === 'skills' && (
              skills && skills.length > 0 && (
                <ScrollView>
                  {skills.map((skill, index) => (
                    <Text key={index} style={{ fontSize: 16, marginBottom: 5 }}>
                      [Level {Math.floor(skill.level)} - {String(Math.floor(skill.level % 1 * 100)).padStart(2, '0')}%] {skill.name}
                    </Text>
                  ))}
                </ScrollView>
              ) || (
                <Text style={{ fontSize: 18, marginTop: 20 }}>No skills available.</Text>
              )
            )}

            { selectedTab === 'projects' && (
              projects && projects.length > 0 && (
                <ScrollView style={{ maxHeight: "50%" }}>
                  {projects.filter((project) => project.status === 'finished').map((project, index) => (
                      <Text key={index} style={{ fontSize: 16 }}>
                        {project.validated ? '✅' : '❌'} {project.name} - {project.finalMark !== null ? project.finalMark : 'N/A'}
                      </Text>
                  ))}
                </ScrollView>
              ) || (
                <Text style={{ fontSize: 18, marginTop: 20 }}>No projects available.</Text>
              )
            )}
          </View>
          ) : (
            <Text style={{ fontSize: 18, marginBottom: 10 }}>No user searched / no data available.</Text>
        )}
      </View>
  );
}
