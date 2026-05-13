import React, { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { updateVente, getVentes } from '../../services/api';

import { VStack } from '@/components/ui/vstack';
import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { Input, InputField } from '@/components/ui/input';
import { Button, ButtonText, ButtonSpinner, ButtonIcon } from '@/components/ui/button';
import { FormControl, FormControlLabel, FormControlLabelText } from '@/components/ui/form-control';
import { Center } from '@/components/ui/center';
import { Spinner } from '@/components/ui/spinner';
import { ArrowLeftIcon } from '@/components/ui/icon';

export default function EditScreen() {
  const { id } = useLocalSearchParams();
  const [design, setDesign] = useState('');
  const [prix, setPrix] = useState('');
  const [quantite, setQuantite] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchVente = async () => {
      try {
        const res = await getVentes();
        const vente = res.find((a: any) => a.numProduit === Number(id));
        if (vente) {
          setDesign(vente.design);
          setPrix(vente.prix.toString());
          setQuantite(vente.quantite.toString());
        } else {
          Alert.alert('Erreur', 'Produit non trouvé');
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }
      } catch (e) {
        Alert.alert('Erreur', 'Impossible de charger les données');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchVente();
  }, [id]);

  const handleUpdate = async () => {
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
      setSaving(true);
      await updateVente(Number(id), { design, prix: prixValue, quantite: quantiteValue });
      Alert.alert('Succès', 'Produit modifié', [
        { 
          text: 'OK', 
          onPress: () => {
             if (router.canGoBack()) router.back();
             else router.replace('/');
          }
        }
      ]);
    } catch (e) {
      Alert.alert('Erreur', 'Échec de la modification');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Center className="flex-1 bg-background-50">
        <Spinner size="large" color="$primary500" />
      </Center>
    );
  }

  return (
    <Box className="flex-1 bg-background-50 p-6 pt-12">
      <Button 
        variant="outline" 
        action="secondary" 
        size="sm" 
        onPress={() => router.back()}
        className="self-start mb-6 rounded-full px-4 border-outline-200 bg-background-0"
      >
        <ButtonIcon as={ArrowLeftIcon} className="text-typography-600 mr-2" />
        <ButtonText className="text-typography-700 font-bold">Retour</ButtonText>
      </Button>

      <VStack space="xl" className="bg-background-0 p-6 rounded-3xl shadow-soft-1 border border-outline-100">
        <Heading size="2xl" className="text-typography-900 mb-2">Modifier Produit #{id}</Heading>

        <FormControl>
          <FormControlLabel className="mb-2">
            <FormControlLabelText className="text-typography-500 uppercase tracking-widest text-xs font-bold">Désignation</FormControlLabelText>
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
          isDisabled={saving} 
          onPress={handleUpdate}
          className="rounded-2xl mt-4 py-4 pb-5 shadow-hard-2"
        >
          {saving ? <ButtonSpinner color="$white" /> : <ButtonText className="font-bold text-lg tracking-wide">Mettre à jour</ButtonText>}
        </Button>
      </VStack>
    </Box>
  );
}
