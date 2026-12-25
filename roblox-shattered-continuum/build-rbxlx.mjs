import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverSrc = fs.readFileSync(path.join(__dirname, 'src', 'ServerMain.server.luau'), 'utf8');
const clientSrc = fs.readFileSync(path.join(__dirname, 'src', 'ClientCombat.client.luau'), 'utf8');

function escapeCdata(src) {
  return src.replace(/\]\]>/g, ']]]]><![CDATA[>');
}

const xml = `<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">
  <External>null</External>
  <External>nil</External>
  <Item class="Workspace" referent="RBX_WORKSPACE">
    <Properties>
      <string name="Name">Workspace</string>
      <float name="Gravity">196.2</float>
    </Properties>
  </Item>
  <Item class="Players" referent="RBX_PLAYERS">
    <Properties>
      <string name="Name">Players</string>
      <bool name="CharacterAutoLoads">true</bool>
    </Properties>
  </Item>
  <Item class="Lighting" referent="RBX_LIGHTING">
    <Properties>
      <string name="Name">Lighting</string>
      <float name="Brightness">2.6</float>
      <string name="TimeOfDay">21:30:00</string>
    </Properties>
  </Item>
  <Item class="ReplicatedStorage" referent="RBX_REP">
    <Properties>
      <string name="Name">ReplicatedStorage</string>
    </Properties>
  </Item>
  <Item class="ServerScriptService" referent="RBX_SSS">
    <Properties>
      <string name="Name">ServerScriptService</string>
    </Properties>
    <Item class="Script" referent="RBX_SERVER_MAIN">
      <Properties>
        <string name="Name">ServerMain</string>
        <bool name="Disabled">false</bool>
        <token name="RunContext">0</token>
        <ProtectedString name="Source"><![CDATA[${escapeCdata(serverSrc)}]]></ProtectedString>
      </Properties>
    </Item>
  </Item>
  <Item class="StarterGui" referent="RBX_SGUI">
    <Properties>
      <string name="Name">StarterGui</string>
    </Properties>
  </Item>
  <Item class="StarterPlayer" referent="RBX_SP">
    <Properties>
      <string name="Name">StarterPlayer</string>
    </Properties>
    <Item class="StarterPlayerScripts" referent="RBX_SPS">
      <Properties>
        <string name="Name">StarterPlayerScripts</string>
      </Properties>
      <Item class="LocalScript" referent="RBX_CLIENT_COMBAT">
        <Properties>
          <string name="Name">ClientCombat</string>
          <bool name="Disabled">false</bool>
          <ProtectedString name="Source"><![CDATA[${escapeCdata(clientSrc)}]]></ProtectedString>
        </Properties>
      </Item>
    </Item>
  </Item>
</roblox>
`;

const outPath = path.join(__dirname, 'ShatteredContinuum.rbxlx');
fs.writeFileSync(outPath, xml, 'utf8');
console.log('Generated', outPath, `(${Buffer.byteLength(xml)} bytes)`);
