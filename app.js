const defaut = { somme: 25000, jour1: 6, jour2: 18, versements: [] };
let etat = JSON.parse(localStorage.getItem('epargne')) || defaut;

function sauver() {
  localStorage.setItem('epargne', JSON.stringify(etat));
}

function moisCourant() {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1);
}

function formater(n) {
  return n.toLocaleString('fr-FR') + ' F';
}

function afficher() {
  document.getElementById('somme').value = etat.somme;
  document.getElementById('jour1').value = etat.jour1;
  document.getElementById('jour2').value = etat.jour2;

  const objectif = etat.somme * 2;
  const ceMois = etat.versements.filter(v => v.mois === moisCourant());
  const total = ceMois.reduce((s, v) => s + v.montant, 0);

  document.getElementById('progression').textContent =
    formater(total) + ' / ' + formater(objectif);
  document.getElementById('remplissage').style.width =
    Math.min(100, (total / objectif) * 100) + '%';

  const aujourdhui = new Date().getDate();
  let prochain = [etat.jour1, etat.jour2].sort((a, b) => a - b)
    .find(j => j >= aujourdhui);
  document.getElementById('prochain').textContent = prochain
    ? 'Prochain rappel : le ' + prochain
    : 'Prochain rappel : le ' + Math.min(etat.jour1, etat.jour2) + ' du mois prochain';
}

document.getElementById('sauver').onclick = () => {
  etat.somme = Number(document.getElementById('somme').value);
  etat.jour1 = Number(document.getElementById('jour1').value);
  etat.jour2 = Number(document.getElementById('jour2').value);
  sauver();
  afficher();
};

document.getElementById('fait').onclick = () => {
  etat.versements.push({ mois: moisCourant(), montant: etat.somme });
  sauver();
  afficher();
};

document.getElementById('annuler').onclick = () => {
  etat.versements.pop();
  sauver();
  afficher();
};

document.getElementById('notifs').onclick = async () => {
  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    alert('Rappels activés !');
  }
};

function verifierRappel() {
  const aujourdhui = new Date().getDate();
  const cle = 'rappel-' + new Date().toDateString();
  if ((aujourdhui === etat.jour1 || aujourdhui === etat.jour2)
      && Notification.permission === 'granted'
      && !localStorage.getItem(cle)) {
    new Notification('Épargne', {
      body: 'Aujourd\'hui, mets ' + formater(etat.somme) + ' de côté !'
    });
    localStorage.setItem(cle, '1');
  }
}

afficher();
verifierRappel();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
