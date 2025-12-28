#!/usr/bin/env node

/**
 * 新規プロジェクト生成スクリプト
 * テンプレートから新しいElectronアプリプロジェクトを生成
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

function replaceTemplate(content, replacements) {
  let result = content;
  for (const [key, value] of Object.entries(replacements)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value);
  }
  return result;
}

function copyDirectory(src, dest, replacements = {}) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath, replacements);
    } else {
      let content = fs.readFileSync(srcPath, 'utf8');
      if (entry.name.endsWith('.template')) {
        content = replaceTemplate(content, replacements);
        const destFileName = entry.name.replace('.template', '');
        fs.writeFileSync(path.join(dest, destFileName), content);
      } else if (entry.name !== '.gitkeep') {
        content = replaceTemplate(content, replacements);
        fs.writeFileSync(destPath, content);
      }
    }
  }
}

async function main() {
  console.log('=== Electronアプリプロジェクト生成 ===\n');

  const projectName = await question('プロジェクト名: ');
  const projectDescription = await question('プロジェクトの説明: ');
  const author = await question('作成者名: ');

  const projectDir = path.join(process.cwd(), projectName);

  if (fs.existsSync(projectDir)) {
    console.error(`エラー: ${projectName} は既に存在します`);
    process.exit(1);
  }

  const templateDir = path.join(__dirname, '..');
  const srcDir = path.join(templateDir, 'src');
  const templatesDir = path.join(templateDir, 'templates');

  const replacements = {
    PROJECT_NAME: projectName,
    PROJECT_DESCRIPTION: projectDescription,
    AUTHOR: author,
    APP_NAME: projectName
  };

  console.log('\nプロジェクトを生成中...');

  // srcディレクトリをコピー
  copyDirectory(srcDir, path.join(projectDir, 'src'), replacements);

  // テンプレートファイルをコピー
  if (fs.existsSync(templatesDir)) {
    const files = fs.readdirSync(templatesDir);
    for (const file of files) {
      const srcPath = path.join(templatesDir, file);
      const stat = fs.statSync(srcPath);
      
      if (stat.isFile() && file.endsWith('.template')) {
        let content = fs.readFileSync(srcPath, 'utf8');
        content = replaceTemplate(content, replacements);
        const destFileName = file.replace('.template', '');
        fs.writeFileSync(path.join(projectDir, destFileName), content);
      }
    }
  }

  // .gitignoreをコピー
  const gitignorePath = path.join(templateDir, '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    fs.copyFileSync(gitignorePath, path.join(projectDir, '.gitignore'));
  }

  // .pnpmrcテンプレートをコピー
  const pnpmrcTemplatePath = path.join(templatesDir, '.pnpmrc.template');
  if (fs.existsSync(pnpmrcTemplatePath)) {
    let content = fs.readFileSync(pnpmrcTemplatePath, 'utf8');
    content = replaceTemplate(content, replacements);
    fs.writeFileSync(path.join(projectDir, '.pnpmrc'), content);
  }

  // 設定ファイルをコピー（.editorconfig, .prettierrc, .eslintrc.jsなど）
  const configFiles = ['.editorconfig', '.prettierrc', '.prettierignore', '.eslintrc.js', '.eslintignore'];
  for (const configFile of configFiles) {
    const srcPath = path.join(templateDir, configFile);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(projectDir, configFile));
    }
  }

  // .vscode設定をコピー
  const vscodeSrcDir = path.join(templateDir, '.vscode');
  const vscodeDestDir = path.join(projectDir, '.vscode');
  if (fs.existsSync(vscodeSrcDir)) {
    if (!fs.existsSync(vscodeDestDir)) {
      fs.mkdirSync(vscodeDestDir, { recursive: true });
    }
    const vscodeFiles = fs.readdirSync(vscodeSrcDir);
    for (const file of vscodeFiles) {
      const srcPath = path.join(vscodeSrcDir, file);
      const destPath = path.join(vscodeDestDir, file);
      fs.copyFileSync(srcPath, destPath);
    }
  }

  // LICENSEをコピー
  const licensePath = path.join(templateDir, 'LICENSE');
  if (fs.existsSync(licensePath)) {
    fs.copyFileSync(licensePath, path.join(projectDir, 'LICENSE'));
  }

  console.log(`\n✅ プロジェクト "${projectName}" が生成されました！`);
  console.log(`\n次のコマンドを実行してください:`);
  console.log(`  cd ${projectName}`);
  console.log(`  pnpm install`);
  console.log(`  pnpm start`);

  rl.close();
}

main().catch(err => {
  console.error('エラーが発生しました:', err);
  process.exit(1);
});

