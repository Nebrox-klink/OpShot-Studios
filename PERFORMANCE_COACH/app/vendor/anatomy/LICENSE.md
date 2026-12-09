# anatomy3.glb

Musklene, skjelettet og huden på hodet er hentet fra BodyParts3D, versjon 3.0 (20110915):

"BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan"
https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en

Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K. BodyParts3D: 3D structure database for
anatomical concepts. Nucleic Acids Res. 2009;37(Database issue):D782-5. https://doi.org/10.1093/nar/gkn613

Endringer: musklene er slått sammen til én mesh per muskelgruppe i appen, forenklet til ca. 140 000 trekanter,
flyttet til meter med y opp, og komprimert (KHR_mesh_quantization). Skjelettet (uten hodeskalle) og hånd- og fotmusklene ligger under musklene. Huden er klippet til hodet og farget etter ansiktsmusklene under (skulpturert ansikt), øynene er farget, og hver muskel har egen farge og bakt skyggelegging (AO).
Skriptet ligger i `scripts/build-anatomy.mjs`.

Denne filen (anatomy3.glb) deles videre under samme lisens, CC BY-SA 2.1 Japan.
