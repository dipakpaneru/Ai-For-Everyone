function simulate() {
    const messages = [
        { role: 'assistant', content: 'Hello' },
        { role: 'user', content: 'i need a problem' },
        { role: 'assistant', content: 'Okay... processes.' }
    ];
    
    const textToSend = 'how about tracking inventory?';
    
    const rawHistory = messages
      .filter((m, i) => i > 0 && m.content)
      .map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));
      
    const historyToSend = [];
    for (const msg of rawHistory) {
      if (historyToSend.length === 0) {
        if (msg.role === 'user') historyToSend.push(msg);
      } else {
        if (historyToSend[historyToSend.length - 1].role === msg.role) {
          historyToSend[historyToSend.length - 1].parts[0].text += '\n\n' + msg.parts[0].text;
        } else {
          historyToSend.push(msg);
        }
      }
    }

    if (historyToSend.length > 0 && historyToSend[historyToSend.length - 1].role === 'user') {
      historyToSend[historyToSend.length - 1].parts[0].text += '\n\n' + textToSend;
    } else {
      historyToSend.push({
        role: 'user',
        parts: [{ text: textToSend }]
      });
    }
    
    console.log(JSON.stringify(historyToSend, null, 2));
}

simulate();
