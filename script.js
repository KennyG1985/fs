let data = [];
const searchInput = document.getElementById('search');
const resultsBody = document.querySelector('#results tbody');
const noResults = document.getElementById('no-results');
let debounceTimeout;

// Ladda JSON och bygg index
fetch("alla_adresser.json")
  .then(response => response.json())
  .then(json => {
    data = json.map(item => ({
      ...item,
      // 🔥 Bygg ett fält som innehåller allt sökbart i lowercase
      searchField: (
        item.gata + " " +
        item.nummer + " " +
        item.postnummer + " " +
        item.ort + " " +
        item.fulladress
      ).toLowerCase()
    }));
    console.log("✅ JSON laddad:", data.length, "adresser (med indexering)");
  })
  .catch(err => console.error("Kunde inte läsa alla_adresser.json:", err));

// Debounce för sökning
searchInput.addEventListener('input', () => {
  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    performSearch(searchInput.value);
  }, 200);
});

function performSearch(query) {
  const q = query.toLowerCase();
  if (!q) {
    resultsBody.innerHTML = '';
    noResults.style.display = "none";
    return;
  }

  // 🔥 Sökning sker bara i det indexerade fältet
  const filtered = data.filter(item => item.searchField.includes(q)).slice(0, 15);

  resultsBody.innerHTML = '';
  if (filtered.length === 0) {
    noResults.style.display = "block";
  } else {
    noResults.style.display = "none";
    filtered.forEach(item => {
      const row = `<tr>
        <td data-label="Gata">${highlightMatch(item.gata, q)}</td>
        <td data-label="Nummer">${highlightMatch(item.nummer, q)}</td>
        <td data-label="Postnummer">${highlightMatch(item.postnummer, q)}</td>
        <td data-label="Ort">${highlightMatch(item.ort, q)}</td>
        <td data-label="Fulladress">${highlightMatch(item.fulladress, q)}</td>
      </tr>`;
      resultsBody.innerHTML += row;
    });
  }
}

// Highlight matchande text
function highlightMatch(text, query) {
  if (!query) return text;
  const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
  return text.replace(regex, '<span class="highlight">$1</span>');
}

// Escape regex-specialtecken
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
