import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const UserTypeSelector = ({ selectedType, onTypeSelect }) => {
  const userTypes = [
    {
      id: 'cliente',
      title: 'Cliente',
      description: 'Agendar serviços de barbearia',
      icon: 'person-outline'
    },
    {
      id: 'barbeiro',
      title: 'Barbeiro',
      description: 'Oferecer serviços profissionais',
      icon: 'cut-outline'
    }
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Selecione o tipo de conta</Text>
      <View style={styles.optionsContainer}>
        {userTypes.map((type) => (
          <TouchableOpacity
            key={type.id}
            style={[
              styles.option,
              selectedType === type.id && styles.selectedOption
            ]}
            onPress={() => onTypeSelect(type.id)}
          >
            <View style={styles.iconContainer}>
              <Ionicons
                name={type.icon}
                size={32}
                color={selectedType === type.id ? '#fff' : '#4a4a4a'}
              />
            </View>
            <View style={styles.textContainer}>
              <Text style={[
                styles.optionTitle,
                selectedType === type.id && styles.selectedText
              ]}>
                {type.title}
              </Text>
              <Text style={[
                styles.optionDescription,
                selectedType === type.id && styles.selectedDescription
              ]}>
                {type.description}
              </Text>
            </View>
            {selectedType === type.id && (
              <Ionicons
                name="checkmark-circle"
                size={24}
                color="#fff"
                style={styles.checkIcon}
              />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center',
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    backgroundColor: '#4a4a4a',
    borderColor: '#6a6a6a',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  selectedText: {
    color: '#fff',
  },
  selectedDescription: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  checkIcon: {
    marginLeft: 10,
  },
});

export default UserTypeSelector;