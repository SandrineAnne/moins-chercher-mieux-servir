<#
.SYNOPSIS
  Relevé d'un partage de fichiers pour l'outil « Dossiers au clair ». LECTURE SEULE.
.DESCRIPTION
  Écrit un seul fichier CSV : emplacement, taille et dates de chaque fichier, et, pour chaque dossier,
  s'il est ouvert à tout le monde, si l'héritage des droits est rompu, et le nombre de comptes supprimés encore présents dans les droits.
  Le script n'ouvre aucun document, ne modifie et ne supprime rien. Il ne relève aucun nom d'agent ni de propriétaire.
  Attention : un nom de fichier peut citer une personne. Le relevé reste sur le réseau interne, dans un dossier réservé.
.PARAMETER Racine
  Dossier ou partage à relever. Exemple : \\serveur\COMMUN-SPORTS
.PARAMETER Sortie
  Fichier CSV à créer. Le script refuse d'écraser un fichier existant ou d'écrire dans le dossier relevé.
.PARAMETER SansDroits
  Ne pas relever les droits des dossiers (plus rapide).
.EXAMPLE
  powershell.exe -NoProfile -File .\releve-serveur.ps1 -Racine '\\serveur\COMMUN-SPORTS' -Sortie 'D:\Releves\sports.csv'
.NOTES
  Windows PowerShell 5.1 ou plus. À lancer de nuit, avec un compte qui a seulement le droit de lire. Version 0.4.0.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$Racine,
  [Parameter(Mandatory = $true)][string]$Sortie,
  [switch]$SansDroits
)
Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

if (-not [System.IO.Directory]::Exists($Racine)) { throw "Dossier introuvable : $Racine" }
$Racine = [System.IO.Path]::GetFullPath($Racine).TrimEnd('\', '/')
$Sortie = [System.IO.Path]::GetFullPath($Sortie)
if ([System.IO.File]::Exists($Sortie)) { throw "Le fichier existe déjà : $Sortie" }
if ($Sortie.StartsWith($Racine + [System.IO.Path]::DirectorySeparatorChar, [System.StringComparison]::OrdinalIgnoreCase)) { throw 'Choisir une sortie en dehors du dossier relevé.' }

# Emplacements longs (plus de 260 caractères) : préfixe étendu de Windows.
function Get-Etendu([string]$c) {
  if ([System.IO.Path]::DirectorySeparatorChar -ne '\' -or $c.StartsWith('\\?\')) { return $c }
  if ($c.StartsWith('\\')) { return '\\?\UNC\' + $c.Substring(2) }
  return '\\?\' + $c
}
# Groupes qui ouvrent un dossier à toute l'organisation, reconnus par leur identifiant technique (valable dans toutes les langues).
function Test-Large([string]$sid) { return ($sid -eq 'S-1-1-0') -or ($sid -eq 'S-1-5-11') -or ($sid -eq 'S-1-5-32-545') -or ($sid -match '^S-1-5-21-.*-(513|514|515)$') }
function Get-Droits([string]$c) {
  $r = @{ lecture = 0; ecriture = 0; rompu = 0; orphelins = 0 }
  $acl = Get-Acl -LiteralPath $c
  if ($acl.AreAccessRulesProtected) { $r.rompu = 1 }
  foreach ($regle in $acl.GetAccessRules($true, $true, [System.Security.Principal.SecurityIdentifier])) {
    if ([string]$regle.AccessControlType -ne 'Allow') { continue }
    $sid = [string]$regle.IdentityReference.Value
    if (Test-Large $sid) {
      $droits = [int]$regle.FileSystemRights
      # Lire, puis créer ou écrire ; les valeurs « génériques » de Windows (tout, lecture, écriture) comptent aussi.
      if (($droits -band 0x1) -or ($droits -band 0x10000000) -or ($droits -lt 0)) { $r.lecture = 1 }
      if (($droits -band 0x2) -or ($droits -band 0x50000000)) { $r.ecriture = 1 }
    } elseif ($sid -like 'S-1-5-21-*') {
      if (-not $script:connus.ContainsKey($sid)) {
        try { [void]$regle.IdentityReference.Translate([System.Security.Principal.NTAccount]); $script:connus[$sid] = $true } catch { $script:connus[$sid] = $false }
      }
      if (-not $script:connus[$sid]) { $r.orphelins++ }
    }
  }
  return $r
}
function Get-Champ([string]$t) { return '"' + $t.Replace('"', '""').Replace("`r", ' ').Replace("`n", ' ') + '"' }

$script:connus = @{}
$inaccessibles = 0; $droitsNonLus = 0; $fichiers = 0; $dossiers = 0
$debut = Get-Date
$flux = New-Object System.IO.StreamWriter($Sortie, $false, (New-Object System.Text.UTF8Encoding($true)))
try {
  $flux.WriteLine('type;chemin;taille;modifie;cree;ouvert_lecture;ouvert_ecriture;heritage_rompu;comptes_supprimes')
  $pile = New-Object 'System.Collections.Generic.Stack[string]'
  $pile.Push($Racine)
  while ($pile.Count -gt 0) {
    $ici = $pile.Pop(); $dossiers++
    $relatif = ''; if ($ici.Length -gt $Racine.Length) { $relatif = $ici.Substring($Racine.Length + 1).Replace('\', '/') }
    $d = @{ lecture = ''; ecriture = ''; rompu = ''; orphelins = '' }
    if (-not $SansDroits) { try { $d = Get-Droits $ici } catch { $droitsNonLus++ } }
    $flux.WriteLine('D;' + (Get-Champ $relatif) + ';;;;' + $d.lecture + ';' + $d.ecriture + ';' + $d.rompu + ';' + $d.orphelins)
    try {
      $info = New-Object System.IO.DirectoryInfo((Get-Etendu $ici))
      foreach ($e in $info.EnumerateFileSystemInfos()) {
        $chemin = $ici + [System.IO.Path]::DirectorySeparatorChar + $e.Name
        if ($e.Attributes -band [System.IO.FileAttributes]::Directory) {
          # Un raccourci de dossier (jonction, lien) n'est jamais suivi : ni boucle, ni sortie du dossier relevé.
          if (-not ($e.Attributes -band [System.IO.FileAttributes]::ReparsePoint)) { $pile.Push($chemin) }
        } else {
          $fichiers++
          $flux.WriteLine('F;' + (Get-Champ $chemin.Substring($Racine.Length + 1).Replace('\', '/')) + ';' + $e.Length + ';' + $e.LastWriteTimeUtc.ToString('yyyy-MM-dd') + ';' + $e.CreationTimeUtc.ToString('yyyy-MM-dd') + ';;;;')
        }
      }
    } catch { $inaccessibles++ }
    if ($dossiers % 200 -eq 0) { Write-Progress -Activity 'Relevé en lecture seule' -Status ("{0} fichiers, {1} dossiers" -f $fichiers, $dossiers) }
  }
  $nom = Split-Path -Leaf $Racine
  $flux.WriteLine('I;' + (Get-Champ $nom) + ';' + $inaccessibles + ';' + $debut.ToString('yyyy-MM-dd') + ';;' + $droitsNonLus + ';;;')
} finally { $flux.Dispose() }
Write-Output ("Relevé terminé : {0} fichiers, {1} dossiers, {2} dossiers inaccessibles, droits non lus sur {3}. Fichier : {4}" -f $fichiers, $dossiers, $inaccessibles, $droitsNonLus, $Sortie)
