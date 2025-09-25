import { View, Text, TextInput, Button, ActivityIndicator, Alert } from 'react-native';
import { useUser } from '@/context/UserContext';
import { fetchUserData } from '@/components/utils';
import React, { useState } from 'react';

export default function SearchScreen() {
  const { user, setUserData } = useUser();
  const [login, setLogin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = () => {
    if (!login) return;
    setIsLoading(true);
    fetchUserData(login.trim().toLowerCase())
      .then((data) => {
        setUserData(data);
      })
      .catch((error) => {
        console.error('Error fetching user data:', error);
        Alert.alert("Error", error.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <View style={{ padding: 10 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
        Search Student
      </Text>
      <View style={{ flexDirection: 'row' }}>
        <TextInput
          placeholder="Enter login..."
          style={{ flex: 1, borderWidth: 1, borderColor: 'gray', padding: 10, marginRight: 10 }}
          value={login}
          onChangeText={setLogin}
          autoCapitalize="none"
        />
        <Button title="Search" onPress={handleSearch} disabled={isLoading} />
      </View>
      
      {isLoading && <ActivityIndicator style={{ marginTop: 20 }} size="large" />}

      {user && (
        <View style={{ marginTop: 20 }}>
          <Text style={{ fontSize: 18, textAlign: 'center' }}>
            Successfully loaded profile for: {user.login}
          </Text>
        </View>
      )}
    </View>
  );
}