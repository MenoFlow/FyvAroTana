import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { addVente } from '../services/api';

import { VStack } from '@/components/ui/vstack';
import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { Input, InputField } from '@/components/ui/input';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { FormControl, FormControlLabel, FormControlLabelText } from '@/components/ui/form-control';

export default function AddScreen() {
  const [design, setDesign] = useState('');
  const [prix, setPrix] = useState('');
  const [quantite, setQuantite] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSave = async () => {
    if (!design.trim() || !prix.trim() || !quantite.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    const prixValue = parseFloat(prix);
    if (isNaN(prixValue) || prixValue < 0) {
      Alert.alert('Erreur', 'Le prix doit être un nombre valide');
      return;
    }

    const quantiteValue = parseInt(quantite);
    if (isNaN(quantiteValue) || quantiteValue < 0) {
      Alert.alert('Erreur', 'La quantité doit être un entier valide');
      return;
    }

    try {
      setLoading(true);
      await addVente({ design, prix: prixValue, quantite: quantiteValue });
      Alert.alert('Succès', 'Produit ajouté avec succès', [
        { 
          text: 'OK', 
          onPress: () => {
            setDesign('');
            setPrix('');
            setQuantite('');
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/');
            }
          }
        }
      ]);
    } catch (e) {
      Alert.alert('Erreur', "Échec de l'ajout du produit");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="flex-1 bg-background-50 p-6">
      <VStack space="xl" className="bg-background-0 p-6 rounded-3xl shadow-soft-1 border border-outline-100 mt-4">
        <Heading size="2xl" className="text-typography-900 mb-2">Nouveau Produit</Heading>

        <FormControl>
          <FormControlLabel className="mb-2">
            <FormControlLabelText className="text-typography-500 uppercase tracking-widest text-xs font-bold">Désignation du produit</FormControlLabelText>
          </FormControlLabel>
          <Input variant="outline" size="xl" className="rounded-2xl border-outline-200 bg-background-50 focus:border-primary-500 focus:bg-background-0">
            <InputField 
              placeholder="Ex: Téléphone Samsung" 
              value={design}
              onChangeText={setDesign}
              className="px-4 py-4 text-typography-800 font-medium"
            />
          </Input>
        </FormControl>

        <FormControl>
          <FormControlLabel className="mb-2">
            <FormControlLabelText className="text-typography-500 uppercase tracking-widest text-xs font-bold">Prix unitaire (AR)</FormControlLabelText>
          </FormControlLabel>
          <Input variant="outline" size="xl" className="rounded-2xl border-outline-200 bg-background-50 focus:border-primary-500 focus:bg-background-0">
            <InputField 
              placeholder="Ex: 50000" 
              keyboardType="numeric"
              value={prix}
              onChangeText={setPrix}
              className="px-4 py-4 text-typography-800 font-medium"
            />
          </Input>
        </FormControl>

        <FormControl>
          <FormControlLabel className="mb-2">
            <FormControlLabelText className="text-typography-500 uppercase tracking-widest text-xs font-bold">Quantité</FormControlLabelText>
          </FormControlLabel>
          <Input variant="outline" size="xl" className="rounded-2xl border-outline-200 bg-background-50 focus:border-primary-500 focus:bg-background-0">
            <InputField 
              placeholder="Ex: 10" 
              keyboardType="numeric"
              value={quantite}
              onChangeText={setQuantite}
              className="px-4 py-4 text-typography-800 font-medium"
            />
          </Input>
        </FormControl>

        <Button 
          size="xl" 
          variant="solid" 
          action="primary" 
          isDisabled={loading} 
          onPress={handleSave}
          className="rounded-2xl mt-4 py-4 pb-5 shadow-hard-2"
        >
          {loading ? <ButtonSpinner color="$white" /> : <ButtonText className="font-bold text-lg tracking-wide">Enregistrer le produit</ButtonText>}
        </Button>
      </VStack>
    </Box>
  );
}
